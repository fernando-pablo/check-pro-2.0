import { useEffect, useMemo, useState } from 'react'
import { sectors, checklistTemplate } from '../../data/equipments'
import { getCurrentDate, getWeekRange } from '../../utils/date'
import { evaluateRule, getWeekKey } from '../../utils/checklist'
import {
    getCollectedEquipmentIds,
    getWeekCollections,
    saveWeekCollection
} from '../../services/checklistService'
import { exportWeekChecklistToExcel } from '../../services/exportService'
import SectorSelector from './SectorSelector'
import EquipmentSelector from './EquipmentSelector'
import NonConformitySection from './NonConformitySection'
import FormActions from './FormActions'
import ChecklistItemRow from './ChecklistItemRow'

const shiftOptions = [
    '06:00 às 14:00',
    '14:00 às 22:00',
    '22:00 às 06:00'
]

const equipmentStatusOptions = ['Em funcionamento', 'Parado']

const initialFormState = {
    collectorName: '',
    shift: '',
    equipmentOperationStatus: '',
    sectorId: '',
    equipmentId: '',
    responses: {},
    note: '',
    image: null
}

export default function ChecklistForm() {
    const [form, setForm] = useState(initialFormState)
    const [weekKey] = useState(getWeekKey())
    const [weekRange] = useState(getWeekRange())
    const [collectedEquipmentIds, setCollectedEquipmentIds] = useState([])

    useEffect(() => {
        setCollectedEquipmentIds(getCollectedEquipmentIds(weekKey))
    }, [weekKey])

    const selectedSector = useMemo(() => {
        return sectors.find((sector) => sector.id === form.sectorId) || null
    }, [form.sectorId])

    const availableEquipments = useMemo(() => {
        if (!selectedSector) return []

        return selectedSector.equipments.filter(
            (equipment) => !collectedEquipmentIds.includes(equipment.id)
        )
    }, [selectedSector, collectedEquipmentIds])

    const selectedEquipment = useMemo(() => {
        return (
            availableEquipments.find(
                (equipment) => equipment.id === form.equipmentId
            ) || null
        )
    }, [availableEquipments, form.equipmentId])

    const hasAnyNC = useMemo(() => {
        return Object.values(form.responses).some(
            (response) => response?.status === 'NC'
        )
    }, [form.responses])

    function resetFormKeepingTopData() {
        setForm((prev) => ({
            collectorName: prev.collectorName,
            shift: prev.shift,
            equipmentOperationStatus: prev.equipmentOperationStatus,
            sectorId: prev.sectorId,
            equipmentId: '',
            responses: {},
            note: '',
            image: null
        }))
    }

    function handleCollectorChange(event) {
        setForm((prev) => ({
            ...prev,
            collectorName: event.target.value
        }))
    }

    function handleShiftChange(event) {
        setForm((prev) => ({
            ...prev,
            shift: event.target.value
        }))
    }

    function handleEquipmentOperationStatusChange(event) {
        setForm((prev) => ({
            ...prev,
            equipmentOperationStatus: event.target.value
        }))
    }

    function handleSectorChange(event) {
        setForm((prev) => ({
            ...prev,
            sectorId: event.target.value,
            equipmentId: '',
            responses: {},
            note: '',
            image: null
        }))
    }

    function handleEquipmentChange(event) {
        setForm((prev) => ({
            ...prev,
            equipmentId: event.target.value,
            responses: {},
            note: '',
            image: null
        }))
    }

    function updateResponse(itemId, patch) {
        setForm((prev) => ({
            ...prev,
            responses: {
                ...prev.responses,
                [itemId]: {
                    ...prev.responses[itemId],
                    ...patch
                }
            }
        }))
    }

    function handleValueChange(itemId, value) {
        const templateItem = checklistTemplate.find((item) => item.id === itemId)

        if (!templateItem) return

        if (templateItem.kind === 'measurement-auto-status') {
            const autoStatus = evaluateRule(value, templateItem.rule)

            updateResponse(itemId, {
                value,
                status: autoStatus
            })

            return
        }

        updateResponse(itemId, { value })
    }

    function handleStatusChange(itemId, status) {
        updateResponse(itemId, { status })
    }

    function handleNoteChange(value) {
        setForm((prev) => ({
            ...prev,
            note: value
        }))
    }

    function handleImageChange(file) {
        setForm((prev) => ({
            ...prev,
            image: file
        }))
    }

    function validateForm() {
        if (!form.collectorName.trim()) {
            alert('Informe o técnico responsável.')
            return false
        }

        if (!form.shift) {
            alert('Selecione o turno.')
            return false
        }

        if (!form.equipmentOperationStatus) {
            alert('Selecione se o equipamento está em funcionamento ou parado.')
            return false
        }

        if (!form.sectorId) {
            alert('Selecione um setor.')
            return false
        }

        if (!form.equipmentId) {
            alert('Selecione um equipamento.')
            return false
        }

        if (!selectedEquipment) {
            alert('Equipamento inválido ou já coletado nesta semana.')
            return false
        }

        for (const item of checklistTemplate) {
            const response = form.responses[item.id]

            if (
                (item.kind === 'measurement-auto-status' ||
                    item.kind === 'measurement-manual-status') &&
                (!response?.value || String(response.value).trim() === '')
            ) {
                alert(`Preencha o valor de: ${item.label}`)
                return false
            }

            if (
                (item.kind === 'measurement-manual-status' ||
                    item.kind === 'status-only') &&
                (!response?.status || String(response.status).trim() === '')
            ) {
                alert(`Selecione C ou NC para: ${item.label}`)
                return false
            }

            if (
                item.kind === 'measurement-auto-status' &&
                (!response?.status || String(response.status).trim() === '')
            ) {
                alert(`O status automático de ${item.label} não foi calculado.`)
                return false
            }
        }

        if (hasAnyNC && !form.note.trim()) {
            alert('Observação é obrigatória quando houver qualquer NC.')
            return false
        }

        return true
    }

    function handleSubmit(event) {
        event.preventDefault()

        if (!validateForm()) return

        const payload = {
            weekKey,
            weekLabel: weekRange.label,
            collectedAt: new Date().toISOString(),
            collectedDate: getCurrentDate(),
            collectorName: form.collectorName.trim(),
            shift: form.shift,
            equipmentOperationStatus: form.equipmentOperationStatus,
            sectorId: selectedSector.id,
            sectorName: selectedSector.name,
            equipmentId: selectedEquipment.id,
            equipmentName: selectedEquipment.name,
            responses: form.responses,
            note: form.note,
            imageName: form.image?.name || null
        }

        const updatedCollections = saveWeekCollection(weekKey, payload)

        setCollectedEquipmentIds(
            updatedCollections.map((item) => item.equipmentId)
        )

        alert('Checklist salvo com sucesso.')
        resetFormKeepingTopData()
    }

    function handleExport() {
        const weekRecords = getWeekCollections(weekKey)
        exportWeekChecklistToExcel(weekRange.label, weekRecords)
    }

    return (
        <form className="checklist-form" onSubmit={handleSubmit}>
            <div className="card">
                <div className="form-grid form-grid--top">
                    <div className="form-group">
                        <label>Data</label>
                        <input type="text" value={getCurrentDate()} disabled />
                    </div>

                    <div className="form-group">
                        <label>Período da semana</label>
                        <input type="text" value={weekRange.label} disabled />
                    </div>

                    <div className="form-group">
                        <label htmlFor="collectorName">Técnico responsável</label>
                        <input
                            id="collectorName"
                            type="text"
                            value={form.collectorName}
                            onChange={handleCollectorChange}
                            placeholder="Digite o nome do técnico responsável"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="shift">Turno</label>
                        <select
                            id="shift"
                            value={form.shift}
                            onChange={handleShiftChange}
                        >
                            <option value="">Selecione</option>
                            {shiftOptions.map((shift) => (
                                <option key={shift} value={shift}>
                                    {shift}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="equipmentOperationStatus">
                            Status do equipamento
                        </label>
                        <select
                            id="equipmentOperationStatus"
                            value={form.equipmentOperationStatus}
                            onChange={handleEquipmentOperationStatusChange}
                        >
                            <option value="">Selecione</option>
                            {equipmentStatusOptions.map((status) => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                        </select>
                    </div>

                    <SectorSelector
                        sectors={sectors}
                        value={form.sectorId}
                        onChange={handleSectorChange}
                    />

                    <EquipmentSelector
                        equipments={availableEquipments}
                        value={form.equipmentId}
                        onChange={handleEquipmentChange}
                    />
                </div>
            </div>

            {selectedEquipment && (
                <div className="card">
                    <div className="section-header">
                        <h2>Checklist do equipamento</h2>
                        <span className="badge">{selectedEquipment.name}</span>
                    </div>

                    <div className="checklist-items">
                        {checklistTemplate.map((item) => (
                        <ChecklistItemRow
                                key={item.id}
                                item={item}
                                response={form.responses[item.id]}
                                onValueChange={handleValueChange}
                                onStatusChange={handleStatusChange}
                            />
                        ))}
                    </div>
                </div>
            )}

            {hasAnyNC && (
                <NonConformitySection
                    note={form.note}
                    onNoteChange={handleNoteChange}
                    onImageChange={handleImageChange}
                />
            )}

            <FormActions onExport={handleExport} />
        </form>
    )
}
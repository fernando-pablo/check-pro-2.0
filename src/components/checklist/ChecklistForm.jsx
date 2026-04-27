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
    stoppedEquipmentObservation: '',
    image: null
}

export default function ChecklistForm() {
    const [form, setForm] = useState(initialFormState)
    const [weekKey] = useState(getWeekKey())
    const [weekRange] = useState(getWeekRange())
    const [collectedEquipmentIds, setCollectedEquipmentIds] = useState([])
    const [formMessage, setFormMessage] = useState(null)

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

    const isStopped = form.equipmentOperationStatus === 'Parado'

    const hasAnyNC = useMemo(() => {
        return Object.values(form.responses).some(
            (response) => response?.status === 'NC'
        )
    }, [form.responses])

    function showMessage(type, text) {
        setFormMessage({ type, text })
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    function clearMessage() {
        setFormMessage(null)
    }

    function resetFormKeepingTopData() {
        setForm((prev) => ({
            collectorName: prev.collectorName,
            shift: prev.shift,
            equipmentOperationStatus: '',
            sectorId: prev.sectorId,
            equipmentId: '',
            responses: {},
            stoppedEquipmentObservation: '',
            image: null
        }))
    }

    function handleCollectorChange(event) {
        clearMessage()

        setForm((prev) => ({
            ...prev,
            collectorName: event.target.value
        }))
    }

    function handleShiftChange(event) {
        clearMessage()

        setForm((prev) => ({
            ...prev,
            shift: event.target.value
        }))
    }

    function handleEquipmentOperationStatusChange(event) {
        clearMessage()

        const status = event.target.value

        setForm((prev) => ({
            ...prev,
            equipmentOperationStatus: status,
            responses: status === 'Parado' ? {} : prev.responses
        }))
    }

    function handleSectorChange(event) {
        clearMessage()

        setForm((prev) => ({
            ...prev,
            sectorId: event.target.value,
            equipmentId: '',
            equipmentOperationStatus: '',
            responses: {},
            stoppedEquipmentObservation: '',
            image: null
        }))
    }

    function handleEquipmentChange(event) {
        clearMessage()

        setForm((prev) => ({
            ...prev,
            equipmentId: event.target.value,
            equipmentOperationStatus: '',
            responses: {},
            stoppedEquipmentObservation: '',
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
        clearMessage()

        const templateItem = checklistTemplate.find((item) => item.id === itemId)

        if (!templateItem) return

        if (templateItem.kind === 'measurement-auto-status') {
            const autoStatus = evaluateRule(value, templateItem.rule)

            updateResponse(itemId, {
                value,
                status: autoStatus,
                observation: autoStatus === 'NC' ? undefined : ''
            })

            return
        }

        updateResponse(itemId, { value })
    }

    function handleStatusChange(itemId, status) {
        clearMessage()

        updateResponse(itemId, {
            status,
            observation: status === 'NC' ? undefined : ''
        })
    }

    function handleObservationChange(itemId, observation) {
        clearMessage()

        updateResponse(itemId, { observation })
    }

    function handleStoppedEquipmentObservationChange(event) {
        clearMessage()

        setForm((prev) => ({
            ...prev,
            stoppedEquipmentObservation: event.target.value
        }))
    }

    function validateForm() {
        if (!form.collectorName.trim()) {
            showMessage('error', 'Informe o técnico responsável.')
            return false
        }

        if (!form.shift) {
            showMessage('error', 'Selecione o turno.')
            return false
        }

        if (!form.sectorId) {
            showMessage('error', 'Selecione um setor.')
            return false
        }

        if (!form.equipmentId) {
            showMessage('error', 'Selecione um equipamento.')
            return false
        }

        if (!selectedEquipment) {
            showMessage('error', 'Equipamento inválido ou já coletado nesta semana.')
            return false
        }

        if (!form.equipmentOperationStatus) {
            showMessage('error', 'Selecione o status do equipamento.')
            return false
        }

        if (isStopped) {
            return true
        }

        for (const item of checklistTemplate) {
            const response = form.responses[item.id]

            if (
                (item.kind === 'measurement-auto-status' ||
                    item.kind === 'measurement-manual-status') &&
                (!response?.value || String(response.value).trim() === '')
            ) {
                showMessage('error', `Preencha o valor de: ${item.label}`)
                return false
            }

            if (
                (item.kind === 'measurement-manual-status' ||
                    item.kind === 'status-only') &&
                (!response?.status || String(response.status).trim() === '')
            ) {
                showMessage('error', `Selecione C ou NC para: ${item.label}`)
                return false
            }

            if (
                item.kind === 'measurement-auto-status' &&
                (!response?.status || String(response.status).trim() === '')
            ) {
                showMessage('error', `O status automático de ${item.label} não foi calculado.`)
                return false
            }

            if (
                response?.status === 'NC' &&
                (!response?.observation || !response.observation.trim())
            ) {
                showMessage(
                    'error',
                    `Informe a observação obrigatória para: ${item.label}`
                )
                return false
            }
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
            responses: isStopped ? {} : form.responses,
            stoppedEquipmentObservation: form.stoppedEquipmentObservation,
            imageName: form.image?.name || null
        }

        const updatedCollections = saveWeekCollection(weekKey, payload)

        setCollectedEquipmentIds(
            updatedCollections.map((item) => item.equipmentId)
        )

        showMessage('success', 'Checklist salvo com sucesso.')
        resetFormKeepingTopData()
    }

    function handleExport() {
        const weekRecords = getWeekCollections(weekKey)
        exportWeekChecklistToExcel(weekRange.label, weekRecords)
    }

    return (
        <form className="checklist-form" onSubmit={handleSubmit}>
            {formMessage && (
                <div className={`form-message form-message--${formMessage.type}`}>
                    {formMessage.text}
                </div>
            )}

            <div className="card">
                <div className="section-header">
                    <h2>Dados da coleta</h2>
                </div>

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
                </div>
            </div>

            <div className="card">
                <div className="section-header">
                    <h2>Seleção do equipamento</h2>
                </div>

                <div className="form-grid form-grid--top">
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
                        <div>
                            <h2>Checklist do equipamento</h2>
                            <p className="section-subtitle">{selectedEquipment.name}</p>
                        </div>

                        <span className="badge">{selectedEquipment.type}</span>
                    </div>

                    <div className="equipment-status-block">
                        <label>Status do equipamento</label>

                        <div className="status-toggle status-toggle--equipment">
                            {equipmentStatusOptions.map((status) => (
                                <button
                                    key={status}
                                    type="button"
                                    className={`status-toggle__button ${form.equipmentOperationStatus === status
                                            ? status === 'Parado'
                                                ? 'status-toggle__button--active-nc'
                                                : 'status-toggle__button--active-c'
                                            : ''
                                        }`}
                                    onClick={() =>
                                        handleEquipmentOperationStatusChange({
                                            target: { value: status }
                                        })
                                    }
                                >
                                    <span className="status-toggle__marker" />
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>

                    {isStopped && (
                        <div className="stopped-equipment-box">
                            <strong>Equipamento parado</strong>
                            <p>
                                O checklist técnico foi dispensado porque o equipamento está
                                parado no momento da coleta.
                            </p>

                            <div className="form-group">
                                <label htmlFor="stoppedEquipmentObservation">
                                    Observação sobre a parada (opcional)
                                </label>
                                <textarea
                                    id="stoppedEquipmentObservation"
                                    rows="3"
                                    value={form.stoppedEquipmentObservation}
                                    onChange={handleStoppedEquipmentObservationChange}
                                    placeholder="Ex.: equipamento em manutenção, standby, aguardando operação..."
                                />
                            </div>
                        </div>
                    )}

                    {form.equipmentOperationStatus && (
                        <div
                            className={`checklist-content ${isStopped ? 'checklist-content--disabled' : ''
                                }`}
                        >
                            <div className="checklist-items">
                                {checklistTemplate.map((item) => (
                                    <ChecklistItemRow
                                        key={item.id}
                                        item={item}
                                        response={form.responses[item.id]}
                                        disabled={isStopped}
                                        onValueChange={handleValueChange}
                                        onStatusChange={handleStatusChange}
                                        onObservationChange={handleObservationChange}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            <FormActions onExport={handleExport} />
        </form>
    )
}
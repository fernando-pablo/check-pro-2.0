import * as XLSX from 'xlsx'

function getResponseValue(record, itemId) {
    return record.responses?.[itemId]?.value ?? ''
}

function getResponseStatus(record, itemId) {
    return record.responses?.[itemId]?.status ?? ''
}

function getNonConformities(record) {
    const itemsMap = [
        {
            id: 'filtros-porta-painel',
            label: 'Filtros da porta do painel limpos'
        },
        {
            id: 'ruidos-anormais',
            label: 'Ruídos anormais'
        },
        {
            id: 'fixacao-componentes-partida',
            label: 'Fixação dos componentes da partida'
        },
        {
            id: 'aterramento-painel',
            label: 'Aterramento elétrico do painel'
        },
        {
            id: 'sinaleiros-botoes-painel',
            label: 'Sinaleiros e botões do painel'
        }
    ]

    const nonConformities = itemsMap
        .filter((item) => getResponseStatus(record, item.id) === 'NC')
        .map((item) => item.label)

    return nonConformities.join('; ')
}

export function exportWeekChecklistToExcel(weekLabel, records) {
    if (!records.length) {
        alert('Não existem registros para exportar nesta semana.')
        return
    }

    const rows = records.map((record) => ({
        'Período da semana': weekLabel,
        'Data da coleta': record.collectedDate,
        'Nome do coletor': record.collectorName,
        Setor: record.sectorName,
        Equipamento: record.equipmentName,

        'Temperatura da chave de alimentação (°C)': getResponseValue(
            record,
            'temp-chave-alimentacao'
        ),
        'Temperatura da chave de partida (°C)': getResponseValue(
            record,
            'temp-chave-partida'
        ),
        'Temperatura do cabo de saída (°C)': getResponseValue(
            record,
            'temp-cabo-saida'
        ),
        'Temperatura ambiente da sala (°C)': getResponseValue(
            record,
            'temp-ambiente-sala'
        ),
        'Corrente de saída do equipamento (A)': getResponseValue(
            record,
            'corrente-saida'
        ),

        'Não conformidades': getNonConformities(record),
        Observação: record.note || '',
        Foto: record.imageName || ''
    }))

    const worksheet = XLSX.utils.json_to_sheet(rows)
    const workbook = XLSX.utils.book_new()

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Checklist Semanal')

    const safeLabel = weekLabel.replaceAll('/', '-').replaceAll(' ', '_')
    XLSX.writeFile(workbook, `checklist_semanal_${safeLabel}.xlsx`)
}
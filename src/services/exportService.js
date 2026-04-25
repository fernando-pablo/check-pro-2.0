import * as XLSX from 'xlsx'

function getResponseValue(record, itemId) {
  return record.responses?.[itemId]?.value ?? ''
}

function getResponseStatus(record, itemId) {
  return record.responses?.[itemId]?.status ?? ''
}

function getNcItems(record) {
  const ncMap = [
    {
      id: 'filtros-porta-painel',
      label: 'Filtros'
    },
    {
      id: 'ruidos-anormais',
      label: 'Ruídos'
    },
    {
      id: 'fixacao-componentes-partida',
      label: 'Fixação'
    },
    {
      id: 'aterramento-painel',
      label: 'Aterramento'
    },
    {
      id: 'sinaleiros-botoes-painel',
      label: 'Sinaleiros/Botões'
    }
  ]

  return ncMap
    .filter((item) => getResponseStatus(record, item.id) === 'NC')
    .map((item) => item.label)
}

function hasAnyNC(record) {
  return (
    getNcItems(record).length > 0 ||
    getResponseStatus(record, 'corrente-saida') === 'NC'
  )
}

function overallStatus(record) {
  return hasAnyNC(record) ? 'Não Conforme' : 'Conforme'
}

export function exportWeekChecklistToExcel(weekLabel, records) {
  if (!records.length) {
    alert('Não existem registros para exportar.')
    return
  }

  const coletasRows = records.map((record) => ({
    Período: weekLabel,
    Data: record.collectedDate,
    'Técnico responsável': record.collectorName || '',
    Turno: record.shift || '',
    'Status do equipamento': record.equipmentOperationStatus || '',
    Setor: record.sectorName,
    Equipamento: record.equipmentName,

    'Temp. chave alimentação (°C)': getResponseValue(
      record,
      'temp-chave-alimentacao'
    ),
    'Temp. chave partida (°C)': getResponseValue(
      record,
      'temp-chave-partida'
    ),
    'Temp. cabo saída (°C)': getResponseValue(record, 'temp-cabo-saida'),
    'Temp. ambiente sala (°C)': getResponseValue(
      record,
      'temp-ambiente-sala'
    ),
    'Corrente saída equipamento (A)': getResponseValue(
      record,
      'corrente-saida'
    ),

    'Situação geral': overallStatus(record),
    Observação: record.note || '',
    Foto: record.imageName || ''
  }))

  const ncRows = records.filter(hasAnyNC).map((record) => ({
    Data: record.collectedDate,
    'Técnico responsável': record.collectorName || '',
    Turno: record.shift || '',
    Setor: record.sectorName,
    Equipamento: record.equipmentName,
    'Status do equipamento': record.equipmentOperationStatus || '',
    'Itens NC': [
      ...getNcItems(record),
      ...(getResponseStatus(record, 'corrente-saida') === 'NC'
        ? ['Corrente']
        : [])
    ].join('; '),
    Observação: record.note || '',
    'Status da ação': 'Aberta'
  }))

  const total = records.length
  const ncCount = records.filter(hasAnyNC).length
  const conformes = total - ncCount
  const taxaConformidade = total
    ? `${((conformes / total) * 100).toFixed(1)}%`
    : '0%'

  const resumoRows = [
    {
      Indicador: 'Período da semana',
      Valor: weekLabel
    },
    {
      Indicador: 'Equipamentos coletados',
      Valor: total
    },
    {
      Indicador: 'Equipamentos conformes',
      Valor: conformes
    },
    {
      Indicador: 'Equipamentos não conformes',
      Valor: ncCount
    },
    {
      Indicador: 'Taxa de conformidade',
      Valor: taxaConformidade
    }
  ]

  const workbook = XLSX.utils.book_new()

  const wsColetas = XLSX.utils.json_to_sheet(coletasRows)

  const wsNC = XLSX.utils.json_to_sheet(
    ncRows.length
      ? ncRows
      : [
          {
            Informação: 'Nenhuma não conformidade encontrada'
          }
        ]
  )

  const wsResumo = XLSX.utils.json_to_sheet(resumoRows)

  XLSX.utils.book_append_sheet(workbook, wsColetas, 'Coletas')
  XLSX.utils.book_append_sheet(workbook, wsNC, 'Nao_Conformidades')
  XLSX.utils.book_append_sheet(workbook, wsResumo, 'Resumo_Semanal')

  const fileName = `CheckPro2_Relatorio_${weekLabel
    .replaceAll('/', '-')
    .replaceAll(' ', '_')}.xlsx`

  XLSX.writeFile(workbook, fileName)
}
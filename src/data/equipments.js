export const sectors = [
    {
        id: 'moenda',
        name: 'Moenda',
        equipments: [
            { id: 'moenda-1-terno', name: '1° terno' },
            { id: 'moenda-2-terno', name: '2° terno' },
            { id: 'moenda-3-terno', name: '3° terno' },
            { id: 'moenda-4-terno', name: '4° terno' },
            { id: 'moenda-5-terno', name: '5° terno' }
        ]
    },
    {
        id: 'caldeiras',
        name: 'Caldeiras',
        equipments: [
            { id: 'caldeiras-esteira-elevacao', name: 'Esteira de elevação' },
            { id: 'caldeiras-esteira-distribuidora', name: 'Esteira distribuidora de bagaço' },
            { id: 'caldeiras-esteira-sobra', name: 'Esteira sobra de bagaço' },
            { id: 'caldeiras-esteira-retorno', name: 'Esteira retorno de bagaço' },
            { id: 'caldeiras-moega', name: 'Moega' }
        ]
    },
    {
        id: 'caldeira-1',
        name: 'Caldeira 1',
        equipments: [
            { id: 'caldeira1-ventilador-primario', name: 'Ventilador primário' },
            { id: 'caldeira1-ventilador-secundario', name: 'Ventilador secundário' },
            { id: 'caldeira1-exaustor-1', name: 'Exaustor 1' },
            { id: 'caldeira1-exaustor-2', name: 'Exaustor 2' },
            { id: 'caldeira1-exaustor-3', name: 'Exaustor 3' },
            { id: 'caldeira1-bba-1', name: 'BBA 1 alimentação' },
            { id: 'caldeira1-bba-2', name: 'BBA 2 alimentação' }
        ]
    }
]

export const checklistTemplate = [
    {
        id: 'temp-chave-alimentacao',
        label: 'Temperatura da chave de alimentação (°C)',
        kind: 'measurement-auto-status',
        inputType: 'number',
        unit: '°C',
        required: true,
        rule: {
            operator: '<=',
            limit: 80,
            okLabel: 'C',
            notOkLabel: 'NC'
        }
    },
    {
        id: 'temp-chave-partida',
        label: 'Temperatura da chave de partida (°C)',
        kind: 'measurement-auto-status',
        inputType: 'number',
        unit: '°C',
        required: true,
        rule: {
            operator: '<=',
            limit: 80,
            okLabel: 'C',
            notOkLabel: 'NC'
        }
    },
    {
        id: 'temp-cabo-saida',
        label: 'Temperatura do cabo de saída (°C)',
        kind: 'measurement-auto-status',
        inputType: 'number',
        unit: '°C',
        required: true,
        rule: {
            operator: '<=',
            limit: 70,
            okLabel: 'C',
            notOkLabel: 'NC'
        }
    },
    {
        id: 'temp-ambiente-sala',
        label: 'Temperatura ambiente da sala (°C)',
        kind: 'measurement-auto-status',
        inputType: 'number',
        unit: '°C',
        required: true,
        rule: {
            operator: '<=',
            limit: 32,
            okLabel: 'C',
            notOkLabel: 'NC'
        }
    },
    {
        id: 'corrente-saida',
        label: 'Corrente de saída do equipamento (A)',
        kind: 'measurement-manual-status',
        inputType: 'number',
        unit: 'A',
        required: true,
        statusRequired: true,
        statusOptions: ['C', 'NC'],
        helpText:
            'Inserir o valor da corrente e marcar C ou NC conforme a corrente nominal do motor.'
    },
    {
        id: 'filtros-porta-painel',
        label: 'Filtros da porta do painel limpos',
        kind: 'status-only',
        required: true,
        statusOptions: ['C', 'NC']
    },
    {
        id: 'ruidos-anormais',
        label: 'Ruídos anormais',
        kind: 'status-only',
        required: true,
        statusOptions: ['C', 'NC']
    },
    {
        id: 'fixacao-componentes-partida',
        label: 'Fixação dos componentes da partida',
        kind: 'status-only',
        required: true,
        statusOptions: ['C', 'NC']
    },
    {
        id: 'aterramento-painel',
        label: 'Aterramento elétrico do painel',
        kind: 'status-only',
        required: true,
        statusOptions: ['C', 'NC']
    },
    {
        id: 'sinaleiros-botoes-painel',
        label: 'Sinaleiros e botões do painel',
        kind: 'status-only',
        required: true,
        statusOptions: ['C', 'NC']
    }
]
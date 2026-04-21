export default function ChecklistItemRow({
    item,
    response,
    onValueChange,
    onStatusChange
}) {
    const currentValue = response?.value || ''
    const currentStatus = response?.status || ''

    const isAutoStatus = item.kind === 'measurement-auto-status'
    const isManualStatus =
        item.kind === 'measurement-manual-status' || item.kind === 'status-only'

    function handleNumericChange(value) {
        if (value === '' || /^[0-9]*$/.test(value)) {
            onValueChange(item.id, value)
        }
    }

    return (
        <div className="checklist-tile">
            <div className="checklist-tile__top">
                <label className="checklist-tile__title">{item.label}</label>
                {item.helpText && (
                    <small className="checklist-tile__help">{item.helpText}</small>
                )}
            </div>

            <div className="checklist-tile__bottom">
                {(item.kind === 'measurement-auto-status' ||
                    item.kind === 'measurement-manual-status') && (
                        <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={currentValue}
                            onChange={(e) => handleNumericChange(e.target.value)}
                            placeholder={item.unit ? `Valor em ${item.unit}` : 'Informe o valor'}
                        />
                    )}

                {isAutoStatus && (
                    <div
                        className={`tile-status ${currentStatus === 'NC' ? 'tile-status--nc' : 'tile-status--c'
                            }`}
                    >
                        {currentStatus || '—'}
                    </div>
                )}

                {isManualStatus && (
                    <div className="status-toggle">
                        <button
                            type="button"
                            className={`status-toggle__button ${currentStatus === 'C' ? 'status-toggle__button--active-c' : ''
                                }`}
                            onClick={() => onStatusChange(item.id, 'C')}
                        >
                            <span className="status-toggle__marker" />
                            C
                        </button>

                        <button
                            type="button"
                            className={`status-toggle__button ${currentStatus === 'NC' ? 'status-toggle__button--active-nc' : ''
                                }`}
                            onClick={() => onStatusChange(item.id, 'NC')}
                        >
                            <span className="status-toggle__marker" />
                            NC
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
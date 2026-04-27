export default function ChecklistItemRow({
    item,
    response,
    disabled,
    onValueChange,
    onStatusChange,
    onObservationChange
}) {
    const currentValue = response?.value || ''
    const currentStatus = response?.status || ''
    const currentObservation = response?.observation || ''

    const isAutoStatus = item.kind === 'measurement-auto-status'
    const isManualStatus =
        item.kind === 'measurement-manual-status' || item.kind === 'status-only'

    const isNC = currentStatus === 'NC'

    function handleNumericChange(value) {
        if (value === '' || /^[0-9]*$/.test(value)) {
            onValueChange(item.id, value)
        }
    }

    return (
        <div
            className={`checklist-tile ${disabled ? 'checklist-tile--disabled' : ''
                } ${isNC ? 'checklist-tile--nc' : ''}`}
        >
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
                            disabled={disabled}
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
                            disabled={disabled}
                            className={`status-toggle__button ${currentStatus === 'C' ? 'status-toggle__button--active-c' : ''
                                }`}
                            onClick={() => onStatusChange(item.id, 'C')}
                        >
                            <span className="status-toggle__marker" />
                            C
                        </button>

                        <button
                            type="button"
                            disabled={disabled}
                            className={`status-toggle__button ${currentStatus === 'NC' ? 'status-toggle__button--active-nc' : ''
                                }`}
                            onClick={() => onStatusChange(item.id, 'NC')}
                        >
                            <span className="status-toggle__marker" />
                            NC
                        </button>
                    </div>
                )}

                {isNC && !disabled && (
                    <div className="item-observation">
                        <label>Observação obrigatória — {item.label}</label>
                        <textarea
                            rows="3"
                            value={currentObservation}
                            onChange={(e) => onObservationChange(item.id, e.target.value)}
                            placeholder={`Descreva a não conformidade referente a: ${item.label}`}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}
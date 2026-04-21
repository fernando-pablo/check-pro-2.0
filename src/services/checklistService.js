import { getStorageKey } from '../utils/checklist'

export function getWeekCollections(weekKey) {
    const raw = localStorage.getItem(getStorageKey(weekKey))
    return raw ? JSON.parse(raw) : []
}

export function saveWeekCollection(weekKey, payload) {
    const current = getWeekCollections(weekKey)
    const updated = [...current, payload]
    localStorage.setItem(getStorageKey(weekKey), JSON.stringify(updated))
    return updated
}

export function getCollectedEquipmentIds(weekKey) {
    const collections = getWeekCollections(weekKey)
    return collections.map((item) => item.equipmentId)
}
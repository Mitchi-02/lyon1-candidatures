"use client"

import { useState, useCallback, useMemo } from "react"

interface UseBatchSelectionOptions<T> {
  items: T[]
  getItemId: (item: T) => string
  pageItems: T[]
}

interface UseBatchSelectionReturn {
  selectedIds: Set<string>
  isSelected: (id: string) => boolean
  toggleSelection: (id: string) => void
  togglePageSelection: () => void
  selectByPredicate: (predicate: (id: string) => boolean) => void
  clearSelection: () => void
  selectAll: () => void
  isPageFullySelected: boolean
  isPagePartiallySelected: boolean
  selectionCount: number
}

export function useBatchSelection<T>({
  items,
  getItemId,
  pageItems,
}: UseBatchSelectionOptions<T>): UseBatchSelectionReturn {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const isSelected = useCallback(
    (id: string) => selectedIds.has(id),
    [selectedIds]
  )

  const toggleSelection = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])

  const pageItemIds = useMemo(
    () => pageItems.map(getItemId),
    [pageItems, getItemId]
  )

  const allItemIds = useMemo(
    () => items.map(getItemId),
    [items, getItemId]
  )

  const isPageFullySelected = useMemo(
    () => pageItemIds.length > 0 && pageItemIds.every((id) => selectedIds.has(id)),
    [pageItemIds, selectedIds]
  )

  const isPagePartiallySelected = useMemo(
    () => pageItemIds.some((id) => selectedIds.has(id)) && !isPageFullySelected,
    [pageItemIds, selectedIds, isPageFullySelected]
  )

  const togglePageSelection = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (isPageFullySelected) {
        pageItemIds.forEach((id) => next.delete(id))
      } else {
        pageItemIds.forEach((id) => next.add(id))
      }
      return next
    })
  }, [isPageFullySelected, pageItemIds])

  const selectByPredicate = useCallback(
    (predicate: (id: string) => boolean) => {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        allItemIds.forEach((id) => {
          if (predicate(id)) {
            next.add(id)
          }
        })
        return next
      })
    },
    [allItemIds]
  )

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set())
  }, [])

  const selectAll = useCallback(() => {
    setSelectedIds(new Set(allItemIds))
  }, [allItemIds])

  return {
    selectedIds,
    isSelected,
    toggleSelection,
    togglePageSelection,
    selectByPredicate,
    clearSelection,
    selectAll,
    isPageFullySelected,
    isPagePartiallySelected,
    selectionCount: selectedIds.size,
  }
}

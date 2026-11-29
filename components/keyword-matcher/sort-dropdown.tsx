"use client"

import { useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { BarChart3, Check } from "lucide-react"

interface SortDropdownProps {
  sortOption: string
  isSortDropdownOpen: boolean
  setIsSortDropdownOpen: (isOpen: boolean) => void
  setSortOption: (option: string) => void
}

export function SortDropdown({
  sortOption,
  isSortDropdownOpen,
  setIsSortDropdownOpen,
  setSortOption,
}: SortDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsSortDropdownOpen(false)
      }
    }

    function handleEscapeKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsSortDropdownOpen(false)
      }
    }

    if (isSortDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      document.addEventListener("keydown", handleEscapeKey)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscapeKey)
    }
  }, [isSortDropdownOpen, setIsSortDropdownOpen])

  const handleOptionSelect = (option: string) => {
    setSortOption(option)
    setIsSortDropdownOpen(false)
  }

  const toggleDropdown = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsSortDropdownOpen(!isSortDropdownOpen)
  }

  const options = [
    { value: "relevance", label: "Relevance" },
    { value: "recent", label: "Most recent" },
    { value: "experience", label: "Experience" },
  ]

  const current = options.find((o) => o.value === sortOption)?.label

  return (
    <div className="relative z-20" ref={dropdownRef}>
      <Button variant="outline" size="sm" className="flex items-center gap-2" onClick={toggleDropdown}>
        <BarChart3 size={15} strokeWidth={1.5} className="text-muted-foreground" />
        <span>Sort: {current}</span>
      </Button>

      {isSortDropdownOpen && (
        <div className="absolute right-0 z-50 mt-1 w-44 overflow-hidden rounded-lg border border-border bg-popover py-1">
          {options.map((option) => (
            <button
              key={option.value}
              className="flex w-full items-center justify-between px-3 py-2 text-left text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              onClick={() => handleOptionSelect(option.value)}
            >
              {option.label}
              {sortOption === option.value && <Check size={14} strokeWidth={1.5} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

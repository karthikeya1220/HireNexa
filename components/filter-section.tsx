"use client"

import { Checkbox } from "./ui/checkbox"
import { type ReactNode, useState } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"

interface FilterSectionProps {
  title: string
  items: string[]
  selected: string[]
  onToggle: (item: string) => void
  icon?: ReactNode
}

export function FilterSection({ title, items, selected, onToggle, icon }: FilterSectionProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  const [showAll, setShowAll] = useState(false)

  // Show only 5 items initially, unless showAll is true
  const displayItems = showAll ? items : items.slice(0, 5)
  const hasMoreItems = items.length > 5

  return (
    <div className="space-y-3">
      <div
        className="flex items-center justify-between cursor-pointer group"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="text-sm font-medium text-foreground transition-colors group-hover:text-foreground">
            {title}
          </h3>
        </div>
        {isExpanded ? (
          <ChevronUp size={16} strokeWidth={1.5} className="text-muted-foreground" />
        ) : (
          <ChevronDown size={16} strokeWidth={1.5} className="text-muted-foreground" />
        )}
      </div>

      {isExpanded && (
        <>
          <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar pr-2">
            {displayItems.length > 0 ? (
              displayItems.map((item) => (
                <div key={item} className="flex items-center space-x-2 group">
                  <Checkbox
                    id={`${title}-${item}`}
                    checked={selected.includes(item)}
                    onCheckedChange={() => onToggle(item)}
                    className="data-[state=checked]:border-primary data-[state=checked]:bg-primary"
                  />
                  <label
                    htmlFor={`${title}-${item}`}
                    className="cursor-pointer text-[13px] leading-none text-muted-foreground transition-colors group-hover:text-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {item}
                  </label>
                </div>
              ))
            ) : (
              <div className="text-sm text-muted-foreground">No {title.toLowerCase()} found</div>
            )}
          </div>

          {hasMoreItems && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                setShowAll(!showAll)
              }}
              className="text-xs font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
            >
              {showAll ? "Show less" : `Show all ${items.length} options`}
            </button>
          )}
        </>
      )}
    </div>
  )
}


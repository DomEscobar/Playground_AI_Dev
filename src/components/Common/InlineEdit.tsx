import { useState, useRef, useEffect, useCallback } from 'react'
import './InlineEdit.css'

interface InlineEditProps {
  value: string
  onSave: (newValue: string) => void
  onCancel?: () => void
  placeholder?: string
  className?: string
  multiline?: boolean
}

export function InlineEdit({
  value,
  onSave,
  onCancel,
  placeholder = '',
  className = '',
  multiline = false
}: InlineEditProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  useEffect(() => {
    setEditValue(value)
  }, [value])

  const handleDoubleClick = useCallback(() => {
    setIsEditing(true)
  }, [])

  const handleSave = useCallback(() => {
    const trimmedValue = editValue.trim()
    if (trimmedValue) {
      onSave(trimmedValue)
    } else {
      setEditValue(value)
    }
    setIsEditing(false)
  }, [editValue, onSave, value])

  const handleCancel = useCallback(() => {
    setEditValue(value)
    setIsEditing(false)
    onCancel?.()
  }, [value, onCancel])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (!multiline && e.target instanceof HTMLInputElement) {
        e.preventDefault()
        handleSave()
      } else if (multiline && e.target instanceof HTMLTextAreaElement && e.shiftKey) {
        e.preventDefault()
        handleSave()
      }
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }, [handleSave, handleCancel, multiline])

  const handleBlur = useCallback(() => {
    handleSave()
  }, [handleSave])

  if (isEditing) {
    const inputClass = `inline-edit-input ${className}`.trim()
    if (multiline) {
      return (
        <textarea
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          className={inputClass}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder={placeholder}
          rows={3}
        />
      )
    }
    return (
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        type="text"
        className={inputClass}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        placeholder={placeholder}
      />
    )
  }

  return (
    <div
      className={`inline-edit-display ${className}`.trim()}
      onDoubleClick={handleDoubleClick}
      title="Double-click to edit"
    >
      {value || <span className="inline-edit-placeholder">{placeholder}</span>}
    </div>
  )
}

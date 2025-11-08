'use client'

import { Eye, EyeOff } from 'lucide-react'
import React, { useState } from 'react'
import { Input } from './input'
import { Label } from './label'

type PasswordInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  onBlur?: () => void
  error?: string
}

export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(
  (
    {
      label = 'Senha',
      value,
      onChange,
      onBlur,
      error,
      id = 'password',
      ...props
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = useState(false)

    const handleTogglePasswordVisibility = () => setShowPassword(v => !v)

    return (
      <div className="w-full space-y-2">
        <Label htmlFor={id}>{label}</Label>
        <div className="relative">
          <Input
            id={id}
            ref={ref}
            type={showPassword ? 'text' : 'password'}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder="Digite sua senha"
            {...props}
          />
          <button
            type="button"
            onClick={handleTogglePasswordVisibility}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Mostrar ou ocultar senha"
            tabIndex={0}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        {error && <p className="text-destructive text-xs">{error}</p>}
      </div>
    )
  },
)
PasswordInput.displayName = 'PasswordInput'

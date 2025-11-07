/** biome-ignore-all lint/style/noNonNullAssertion: <explanation> */
'use client'

import { Check, Eye, EyeOffIcon, X } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { z } from 'zod'
import { Input } from './input'
import { Label } from './label'

const validationRules = [
  { id: 'length', text: 'Pelo menos 8 caracteres', regex: /.{8,}/ },
  { id: 'number', text: 'Pelo menos 1 número', regex: /\d/ },
  { id: 'lowercase', text: 'Pelo menos 1 letra minúscula', regex: /[a-z]/ },
  { id: 'uppercase', text: 'Pelo menos 1 letra maiúscula', regex: /[A-Z]/ },
  {
    id: 'special',
    text: 'Pelo menos 1 caracter especial',
    regex: /[^A-Za-z0-9]/,
  },
]

export const strongPasswordSchema = z
  .string()
  .refine(val => validationRules.every(rule => rule.regex.test(val)), {
    message:
      'A senha deve conter pelo menos 8 caracteres, 1 número, 1 letra minúscula, 1 letra maiúscula e 1 caracter especial.',
  })

interface StrongPasswordInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  value: string
  error?: string
}

export const StrongPasswordInput = React.forwardRef<
  HTMLInputElement,
  StrongPasswordInputProps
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
    const [validationState, setValidationState] = useState({
      length: false,
      number: false,
      lowercase: false,
      uppercase: false,
      special: false,
    })
    const [isPristine, setIsPristine] = useState(true)

    useEffect(() => {
      if (value === '') {
        setIsPristine(true)
        setValidationState({
          length: false,
          number: false,
          lowercase: false,
          uppercase: false,
          special: false,
        })
        return
      }
      setIsPristine(false)

      // Update validation state based on rules
      const newValidationState = {
        length: validationRules.find(r => r.id === 'length')!.regex.test(value),
        number: validationRules.find(r => r.id === 'number')!.regex.test(value),
        lowercase: validationRules
          .find(r => r.id === 'lowercase')!
          .regex.test(value),
        uppercase: validationRules
          .find(r => r.id === 'uppercase')!
          .regex.test(value),
        special: validationRules
          .find(r => r.id === 'special')!
          .regex.test(value),
      }
      setValidationState(newValidationState)
    }, [value])

    const handleTogglePasswordVisibility = () => setShowPassword(v => !v)

    return (
      <div className="w-full space-y-4">
        <div className="space-y-2">
          <Label htmlFor={id} aria-label={label}>
            {label}
          </Label>
          <div className="relative">
            <Input
              id={id}
              ref={ref}
              type={showPassword ? 'text' : 'password'}
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              placeholder="Crie uma senha forte"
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
                <EyeOffIcon className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {error && <p className="mt-1 text-destructive text-xs">{error}</p>}
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-sm">Requisitos da senha:</h3>
            {isPristine && (
              <p className="text-muted-foreground text-xs">
                A senha não pode estar vazia
              </p>
            )}
          </div>
          <ul className="space-y-2">
            {validationRules.map(rule => (
              <li
                key={rule.id}
                className={`flex items-center text-sm transition-colors duration-300 ${validationState[rule.id as keyof typeof validationState] ? 'text-success' : 'text-muted-foreground'}`}
              >
                {validationState[rule.id as keyof typeof validationState] ? (
                  <Check className="mr-2 h-4 w-4" />
                ) : (
                  <X className="mr-2 h-4 w-4" />
                )}
                <span>{rule.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    )
  },
)
StrongPasswordInput.displayName = 'StrongPasswordInput'

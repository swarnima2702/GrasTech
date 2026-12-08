import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function FormField({
  label,
  type = 'text',
  value,
  onChange,
  help,
  placeholder,
  required = true,
  inputMode,
  autoComplete,
  maxLength,
  className = '',
}) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'

  return (
    <label className={`block text-sm font-medium text-plum-700 ${className}`}>
      {label}
      <span className='relative block'>
        <input
          type={isPassword && showPassword ? 'text' : type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          placeholder={placeholder}
          inputMode={inputMode}
          autoComplete={autoComplete}
          maxLength={maxLength}
          className={`input-bloom ${isPassword ? 'pr-12' : ''}`}
        />
        {isPassword && (
          <button
            type='button'
            onClick={() => setShowPassword((current) => !current)}
            className='absolute right-3 top-1/2 mt-1 -translate-y-1/2 rounded-full p-1.5 text-violet-400 transition hover:bg-violet-50 hover:text-violet-600'
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </span>
      {help && <span className='mt-2 block text-xs font-normal text-plum-500'>{help}</span>}
    </label>
  )
}

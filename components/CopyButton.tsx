'use client'

import { useState } from 'react'

export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button 
      onClick={handleCopy}
      className={`px-4 py-1 rounded-lg text-sm font-bold transition ${
        copied ? 'bg-green-500 text-white' : 'bg-slate-900 text-white hover:bg-slate-800'
      }`}
    >
      {copied ? 'Copied!' : 'Copy'}
    </button>
  )
}
import React from 'react'

export default function Card({title, value, children}:{title:string, value:string, children?:React.ReactNode}){
  return (
    <div className="p-4 rounded-xl glass shadow-sm">
      <div className="text-sm text-slate-300">{title}</div>
      <div className="text-2xl font-semibold">{value}</div>
      <div className="mt-2 text-slate-400 text-sm">{children}</div>
    </div>
  )
}

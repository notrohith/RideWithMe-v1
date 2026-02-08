import * as React from "react"
import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { X } from "lucide-react"

export function cn(...inputs) {
    return twMerge(clsx(inputs))
}

const Sheet = ({ children }) => {
    return <>{children}</>
}

const SheetTrigger = ({ asChild, children, ...props }) => {
    return children
}

const SheetContent = React.forwardRef(({ className, children, ...props }, ref) => {
    // Simplified: just render div, functionality would require state lifting or context like Select
    // preventing errors for now. A full sheet implementation is complex.
    // Given the user code likely uses it for mobile filters, we might just hide it or render it in place if really needed.
    // BUT, to avoid breaking the build, we export these empty/passthrough components.
    // If the user code tries to use Trigger to open Content, it won't work without context.

    // Let's make a simple context version like Select if possible, or just a valid placeholder.
    return null
})

// Quick context implementation for basic functionality
const SheetContext = React.createContext({})

const SheetActual = ({ children }) => {
    const [open, setOpen] = React.useState(false)
    return (
        <SheetContext.Provider value={{ open, setOpen }}>
            {children}
        </SheetContext.Provider>
    )
}

const SheetTriggerActual = ({ asChild, children, ...props }) => {
    const { setOpen } = React.useContext(SheetContext)
    // clone element if asChild, else wrap
    return (
        <div onClick={() => setOpen(true)} className="inline-block">
            {children}
        </div>
    )
}

const SheetContentActual = ({ className, children, ...props }) => {
    const { open, setOpen } = React.useContext(SheetContext)
    if (!open) return null
    return (
        <div className="fixed inset-0 z-50 bg-black/80 flex justify-end">
            <div className={cn("h-full w-3/4 max-w-sm bg-white p-6 shadow-xl", className)}>
                <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-white transition-opacity hover:opacity-100" onClick={() => setOpen(false)}>
                    <X className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                </button>
                {children}
            </div>
        </div>
    )
}

const SheetHeader = ({ className, ...props }) => (
    <div
        className={cn("flex flex-col space-y-2 text-center sm:text-left", className)}
        {...props}
    />
)

const SheetFooter = ({ className, ...props }) => (
    <div
        className={cn(
            "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
            className
        )}
        {...props}
    />
)

const SheetTitle = React.forwardRef(({ className, ...props }, ref) => (
    <h3
        ref={ref}
        className={cn("text-lg font-semibold text-slate-950", className)}
        {...props}
    />
))

const SheetDescription = React.forwardRef(({ className, ...props }, ref) => (
    <p
        ref={ref}
        className={cn("text-sm text-slate-500", className)}
        {...props}
    />
))

export { SheetActual as Sheet, SheetTriggerActual as SheetTrigger, SheetContentActual as SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription }

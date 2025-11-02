import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider duration={2000}>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast 
            key={id} 
            {...props} 
            duration={2000}
            className="max-w-[90vw] sm:max-w-xs md:max-w-sm animate-in slide-in-from-bottom-5 fade-in-0 duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-5 data-[state=closed]:duration-200"
          >
            <div className="grid gap-1">
              {title && <ToastTitle className="text-xs sm:text-sm font-semibold">{title}</ToastTitle>}
              {description && (
                <ToastDescription className="text-[10px] sm:text-xs opacity-90">{description}</ToastDescription>
              )}
            </div>
            {action}
            <ToastClose className="h-3 w-3 sm:h-4 sm:w-4" />
          </Toast>
        )
      })}
      <ToastViewport className="fixed bottom-0 right-0 z-[100] flex max-h-screen w-full flex-col-reverse p-2 sm:p-4 gap-2 pointer-events-none [&>*]:pointer-events-auto sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col sm:max-w-[360px] md:max-w-[420px]" />
    </ToastProvider>
  )
}

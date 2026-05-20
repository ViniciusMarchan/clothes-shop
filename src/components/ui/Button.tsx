import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../utils/cn'

const buttonVariants = cva(
  // Base: área mínima de toque 44x44px, transição suave
  'inline-flex items-center justify-center font-heading font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 min-h-[44px] min-w-[44px]',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-white hover:bg-primary/90 focus-visible:ring-primary',
        cta: 'bg-cta text-white hover:bg-cta/90 focus-visible:ring-cta',
        secondary: 'border border-primary text-primary hover:bg-primary/10 focus-visible:ring-primary',
        ghost: 'text-primary hover:bg-primary/10 focus-visible:ring-primary',
        danger: 'bg-danger text-white hover:bg-danger/90 focus-visible:ring-danger',
      },
      size: {
        sm: 'h-9 px-3 text-sm rounded-btn',
        md: 'h-11 px-5 text-base rounded-btn',
        lg: 'h-13 px-7 text-lg rounded-btn',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    )
  },
)

Button.displayName = 'Button'

export { Button, buttonVariants }

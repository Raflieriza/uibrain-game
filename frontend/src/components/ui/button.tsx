import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'px-9slice font-arcade inline-flex items-center justify-center gap-2.5 whitespace-nowrap uppercase leading-none tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6d365] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'px-9slice-ice text-[#04446b] [text-shadow:0_2px_0_rgba(255,255,255,0.42)]',
        aqua: 'px-9slice-ice text-[#04446b] [text-shadow:0_2px_0_rgba(255,255,255,0.42)]',
        green: 'px-9slice-green text-[#1d5706] [text-shadow:0_2px_0_rgba(255,255,255,0.42)]',
        amber: 'px-9slice-gold text-[#5e2500] [text-shadow:0_2px_0_rgba(255,255,255,0.42)]',
        coral: 'px-9slice-rose text-[#4f060e] [text-shadow:0_2px_0_rgba(255,255,255,0.35)]',
        cosmic: 'px-9slice-cosmic text-[#f8f7fc]',
        ghost: 'px-9slice-cosmic text-[#f8f7fc]',
      },
      size: {
        default: 'min-h-[46px] px-5 py-2 text-[26px]',
        sm: 'min-h-[44px] px-4 py-1.5 text-[22px]',
        lg: 'min-h-[54px] px-6 py-2.5 text-[30px]',
        icon: 'h-11 w-11 min-h-[44px] min-w-[44px] p-0 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';

export { Button, buttonVariants };

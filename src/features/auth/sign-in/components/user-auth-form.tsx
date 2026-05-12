import { useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { AxiosError } from 'axios'
import { Loader2, LogIn } from 'lucide-react'
import { toast } from 'sonner'
import { login } from '@/api/auth'
import { useAuthStore } from '@/stores/auth-store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/password-input'

const formSchema = z.object({
  email: z.string().min(1, 'Vui lòng nhập email đăng nhập.'),
  password: z
    .string()
    .min(1, 'Vui lòng nhập mật khẩu.')
    .min(6, 'Mật khẩu phải có ít nhất 6 ký tự.'),
})

interface UserAuthFormProps extends React.HTMLAttributes<HTMLFormElement> {
  redirectTo?: string
}

export function UserAuthForm({
  className,
  redirectTo,
  ...props
}: UserAuthFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const { auth } = useAuthStore()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  async function onSubmit(data: z.infer<typeof formSchema>) {
    setIsLoading(true)
    try {
      const response = await login({ email: data.email, password: data.password })
      auth.setAccessToken(response.accessToken)
      auth.setUser(response.user)

      toast.success(`Chào mừng trở lại, ${response.user.email}!`)

      // Redirect to the stored location or root
      const targetPath = !redirectTo || redirectTo === '/' ? '/setting' : redirectTo
      await navigate({ to: targetPath, replace: true })
    } catch (err) {
      // Show a user-friendly message for wrong credentials
      if (err instanceof AxiosError) {
        const status = err.response?.status
        if (status === 401 || status === 400) {
          form.setError('password', {
            type: 'manual',
            message: 'Tên đăng nhập hoặc mật khẩu không đúng.',
          })
          return
        }
      }
      // Generic errors are handled by the axios interceptor (toast shown there)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn('grid gap-5', className)}
        {...props}
      >
        <FormField
          control={form.control}
          name='email'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tên đăng nhập</FormLabel>
              <FormControl>
                <Input placeholder='Nhập tên đăng nhập' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem className='relative'>
              <FormLabel>Mật khẩu</FormLabel>
              <FormControl>
                <PasswordInput placeholder='********' {...field} />
              </FormControl>
              <FormMessage />
              {/*<Link*/}
              {/*  to='/forgot-password'*/}
              {/*  className='absolute inset-e-0 -top-0.5 text-sm font-medium text-muted-foreground hover:opacity-75'*/}
              {/*>*/}
              {/*  Quên mật khẩu?*/}
              {/*</Link>*/}
            </FormItem>
          )}
        />
        <Button className='mt-3 h-11 text-base' disabled={isLoading}>
          {isLoading ? <Loader2 className='animate-spin' /> : <LogIn />}
          Đăng nhập
        </Button>




      </form>
    </Form>
  )
}

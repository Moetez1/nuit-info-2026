import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'

// Placeholder: replaced as soon as the subject is revealed (16:39).
export default function App() {
  return (
    <main className="min-h-svh grid place-items-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Nuit de l'Info 2026</CardTitle>
          <CardDescription>Stack prête : Vite, React, Tailwind v4, shadcn/ui.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => toast.success('Tout fonctionne.')}>Tester</Button>
        </CardContent>
      </Card>
      <Toaster />
    </main>
  )
}

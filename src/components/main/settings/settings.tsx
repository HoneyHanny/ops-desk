import { ThemeToggle } from '@/components/theme-toggle'

const Settings = () => {
  return (
    <div className='p-8'>
      <h2 className='mb-8'>Settings</h2>
      <div className='p-4 flex justify-start items-center gap-4'>
        <ThemeToggle /> Mode
      </div>
    </div>
  )
}

export default Settings

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateUserSchema, type UpdateUserInput } from '@expense-tracker/schemas';
import { useAuthStore } from '../stores/authStore';
import { useUIStore } from '../stores/uiStore';
import { useLogout } from '../hooks/useAuth';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card, { CardContent, CardHeader } from '../components/ui/Card';
import { Moon, Sun, Download, LogOut } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import api from '../lib/api';

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const { theme, toggleTheme } = useUIStore();
  const logout = useLogout();

  const { register, handleSubmit, formState: { errors } } = useForm<UpdateUserInput>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: { name: user?.name, currency: user?.currency, timezone: user?.timezone },
  });

  const updateProfile = useMutation({
    mutationFn: async (data: UpdateUserInput) => {
      const res = await api.patch('/users/profile', data);
      return res.data.data;
    },
    onSuccess: (data) => updateUser(data),
  });

  const exportData = async () => {
    const res = await api.get('/backup/export', { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `budgetly-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>

      {/* Profile */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Profile</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit((data) => updateProfile.mutate(data))} className="space-y-4">
            <Input label="Full Name" error={errors.name?.message} {...register('name')} />
            <Input label="Email" value={user?.email ?? ''} disabled readOnly />
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Currency"
                placeholder="USD"
                maxLength={3}
                error={errors.currency?.message}
                {...register('currency')}
              />
              <Input label="Timezone" placeholder="UTC" {...register('timezone')} />
            </div>
            <Button type="submit" loading={updateProfile.isPending}>Save Changes</Button>
          </form>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Appearance</h2>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Theme</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Currently using {theme} mode
              </p>
            </div>
            <Button variant="secondary" onClick={toggleTheme}>
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              {theme === 'light' ? 'Dark mode' : 'Light mode'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Data Management</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Export Data</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Download all your data as JSON</p>
            </div>
            <Button variant="secondary" size="sm" onClick={exportData}>
              <Download className="h-4 w-4" /> Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-red-600 dark:text-red-400">Danger Zone</h2>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Sign out</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Sign out of your account</p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => logout.mutate()}
              loading={logout.isPending}
            >
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

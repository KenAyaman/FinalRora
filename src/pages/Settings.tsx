import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { getSettings, updateSettings, getAuditLogs, AuditLog } from '@/lib/storage';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

const Settings = () => {
  const { toast } = useToast();
  const [autoLogoutMinutes, setAutoLogoutMinutes] = useState(10);
  const [enableAuditLogs, setEnableAuditLogs] = useState(true);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    const settings = getSettings();
    setAutoLogoutMinutes(settings.autoLogoutMinutes);
    setEnableAuditLogs(settings.enableAuditLogs);
    loadAuditLogs();
  }, []);

  const loadAuditLogs = () => {
    const logs = getAuditLogs();
    setAuditLogs(logs);
  };

  const handleSaveSettings = () => {
    updateSettings({
      autoLogoutMinutes,
      enableAuditLogs,
    });
    toast({
      title: 'Settings Saved',
      description: 'Your settings have been updated successfully.',
    });
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getActionBadgeVariant = (action: string) => {
    switch (action) {
      case 'viewed':
        return 'secondary';
      case 'created':
        return 'default';
      case 'updated':
        return 'outline';
      case 'deleted':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage system settings and security options</p>
      </div>

      {/* Security Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Security Settings</CardTitle>
          <CardDescription>Configure security and privacy options</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="autoLogout">Auto-Logout Timer (minutes)</Label>
            <Input
              id="autoLogout"
              type="number"
              min="1"
              max="60"
              value={autoLogoutMinutes}
              onChange={(e) => setAutoLogoutMinutes(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">
              Automatically log out after this many minutes of inactivity
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="auditLogs">Enable Audit Logs</Label>
              <p className="text-xs text-muted-foreground">
                Track who views and modifies patient records
              </p>
            </div>
            <Switch
              id="auditLogs"
              checked={enableAuditLogs}
              onCheckedChange={setEnableAuditLogs}
            />
          </div>

          <Button onClick={handleSaveSettings}>Save Settings</Button>
        </CardContent>
      </Card>

      {/* Audit Logs */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Audit Logs</CardTitle>
            <CardDescription>View all system activities and record access</CardDescription>
          </div>

          {/* ❌ DELETE REMOVED — NO CLEAR BUTTON */}
        </CardHeader>

        <CardContent>
          {auditLogs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No audit logs recorded yet
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Action</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <Badge variant={getActionBadgeVariant(log.action)}>
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell className="capitalize">{log.targetType}</TableCell>
                      <TableCell className="font-medium">{log.targetName}</TableCell>
                      <TableCell>{log.username}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(log.timestamp)}
                      </TableCell>
                      <TableCell className="text-sm">{log.details || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;

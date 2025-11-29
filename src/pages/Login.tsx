
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import clinicInterior from '@/assets/clinic-interior.jpg';
import logo from '/auroramed-logo.svg';

// Mock user data for simulation
const mockUsers = {
  clinic: { id: 1, username: 'clinic_user', role: 'clinic' as const, name: 'Clinic User', avatar: 'https://github.com/shadcn.png' },
  treasurer: { id: 2, username: 'treasurer_user', role: 'treasurer' as const, name: 'Treasurer User', avatar: 'https://github.com/shadcn.png' },
};

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = (role: 'clinic' | 'treasurer') => {
    const user = mockUsers[role];
    login(user);
    
    toast({
      title: 'Login Successful',
      description: `Welcome, ${user.username}! You are logged in as ${user.role}.`,
    });
    
    if (user.role === 'clinic') {
      navigate('/dashboard');
    } else {
      navigate('/inventory');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Login Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          {/* Logo */}
          <div className="flex justify-center">
            <img src={logo} alt="AuroraMed Logo" className="w-20 h-20" />
          </div>
          
          <div className="text-center">
            <h1 className="text-2xl font-bold">Welcome to AuroraMed</h1>
            <p className="text-muted-foreground">Select a role to log in</p>
          </div>

          {/* Login Buttons */}
          <div className="space-y-4">
            <Button 
              onClick={() => handleLogin('clinic')}
              className="w-full h-12"
            >
              Login as Clinic Staff
            </Button>
            
            <Button 
              onClick={() => handleLogin('treasurer')}
              variant="secondary"
              className="w-full h-12"
            >
              Login as Treasurer
            </Button>
          </div>
        </div>
      </div>

      {/* Right side - Image */}
      <div className="hidden md:block md:w-1/2 relative overflow-hidden">
        <img 
          src={clinicInterior} 
          alt="Medical clinic interior" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-primary/20" />
      </div>
    </div>
  );
};

export default Login;

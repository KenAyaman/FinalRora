import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, BarChart3 } from 'lucide-react';
import clinicLobby from '@/assets/clinic-lobby.jpg';

const Dashboard = () => {
  const navigate = useNavigate();

  const cards = [
    {
      title: 'Patient Records',
      description: 'Manage patient information, medical history, and health data',
      icon: Users,
      action: () => navigate('/patients'),
      buttonText: 'View patients',
      color: 'text-medical-teal',
    },
    {
      title: 'Analytics & Reports',
      description: 'View insights, risk classifications, and health statistics',
      icon: BarChart3,
      action: () => navigate('/analytics'),
      buttonText: 'View reports',
      color: 'text-medical-teal',
    },
  ];

  return (
    <div className="space-y-8">

      {/* Hero Section — Bigger + Grayscale + Lower Text */}
      {/* Hero Section — Bigger + Grayscale + Lower Text */}

      <div 
        className="relative h-80 md:h-[420px] rounded-2xl overflow-hidden shadow-lg group"
      >
        <img 
          src={clinicLobby} 
          alt="Clinic Lobby" 
          className="
            w-full h-full object-cover 
            transition-transform duration-500 ease-in-out 
            group-hover:scale-105
          "
        />

        {/* Neutral dark overlay (NO TEAL) */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/5 to-transparent flex items-end pb-16">
          <div className="container mx-auto px-8">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 drop-shadow-md">
              Welcome To AuroraMed
            </h1>

            <p className="text-lg md:text-xl text-white drop-shadow-md">
              Empowering healthcare through technology
            </p>
          </div>
        </div>
      </div>

      {/* Dashboard Section */}
      <div className="space-y-4">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Dashboard</h2>
          <p className="text-muted-foreground">
            Welcome to Aurora Med - Your comprehensive medical management system
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <Card key={card.title} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Icon className={`w-8 h-8 ${card.color}`} />
                  </div>
                  <CardTitle className="text-xl">{card.title}</CardTitle>
                  <CardDescription className="text-sm">
                    {card.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    onClick={card.action}
                    className="w-full bg-primary hover:bg-primary/90"
                  >
                    {card.buttonText}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default Dashboard;

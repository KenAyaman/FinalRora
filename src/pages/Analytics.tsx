import { useEffect, useState } from 'react';
import { getPatients, Patient } from '@/lib/storage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Analytics = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = () => {
    setPatients(getPatients());
  };

  const filterData = (data: Patient[]) => {
    if (filter === 'all') return data;
    
    return data.filter(p => {
      switch (filter) {
        case 'vaccinated':
          return p.vaccinationStatus === 'Vaccinated';
        case 'kid':
          return p.age < 13;
        case 'teen':
          return p.age >= 13 && p.age < 20;
        case 'adult':
          return p.age >= 20 && p.age < 60;
        case 'senior':
          return p.age >= 60;
        case 'ncd':
          return p.hypertension || p.diabetes || p.asthma || p.heartDisease || p.cancer;
        default:
          return true;
      }
    });
  };

  const filteredPatients = filterData(patients);

  // Age Group Distribution
  const ageGroupData = [
    { name: 'Kid (0-12)', value: filteredPatients.filter(p => p.age < 13).length },
    { name: 'Teen (13-19)', value: filteredPatients.filter(p => p.age >= 13 && p.age < 20).length },
    { name: 'Adult (20-59)', value: filteredPatients.filter(p => p.age >= 20 && p.age < 60).length },
    { name: 'Senior (60+)', value: filteredPatients.filter(p => p.age >= 60).length },
  ];

  // Gender Distribution
  const genderData = [
    { name: 'Male', value: filteredPatients.filter(p => p.gender === 'Male').length },
    { name: 'Female', value: filteredPatients.filter(p => p.gender === 'Female').length },
    { name: 'Other', value: filteredPatients.filter(p => p.gender === 'Other').length },
  ];

  // Vaccination Status
  const vaccinationData = [
    { name: 'Vaccinated', value: filteredPatients.filter(p => p.vaccinationStatus === 'Vaccinated').length },
    { name: 'Partially Vaccinated', value: filteredPatients.filter(p => p.vaccinationStatus === 'Partially Vaccinated').length },
    { name: 'Not Vaccinated', value: filteredPatients.filter(p => p.vaccinationStatus === 'Not Vaccinated').length },
  ];

  // NCD Prevalence
  const ncdData = [
    { name: 'Hypertension', value: filteredPatients.filter(p => p.hypertension).length },
    { name: 'Diabetes', value: filteredPatients.filter(p => p.diabetes).length },
    { name: 'Asthma', value: filteredPatients.filter(p => p.asthma).length },
    { name: 'Heart Disease', value: filteredPatients.filter(p => p.heartDisease).length },
    { name: 'Cancer', value: filteredPatients.filter(p => p.cancer).length },
  ];

  const COLORS = ['#006D77', '#83C5BE', '#EDF6F9', '#FFDDD2', '#E29578'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Analytics & Reports</h1>
          <p className="text-muted-foreground">View insights and health statistics</p>
        </div>

        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter Data" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Patients</SelectItem>
            <SelectItem value="vaccinated">Vaccinated</SelectItem>
            <SelectItem value="kid">Kid (0-12)</SelectItem>
            <SelectItem value="teen">Teen (13-19)</SelectItem>
            <SelectItem value="adult">Adult (20-59)</SelectItem>
            <SelectItem value="senior">Senior (60+)</SelectItem>
            <SelectItem value="ncd">Has NCD</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Patients</CardDescription>
            <CardTitle className="text-3xl">{filteredPatients.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Vaccinated</CardDescription>
            <CardTitle className="text-3xl">
              {filteredPatients.filter(p => p.vaccinationStatus === 'Vaccinated').length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>With NCDs</CardDescription>
            <CardTitle className="text-3xl">
              {filteredPatients.filter(p => p.hypertension || p.diabetes || p.asthma || p.heartDisease || p.cancer).length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Average Age</CardDescription>
            <CardTitle className="text-3xl">
              {filteredPatients.length > 0 
                ? Math.round(filteredPatients.reduce((sum, p) => sum + p.age, 0) / filteredPatients.length)
                : 0
              }
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Age Group Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ageGroupData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#006D77" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Vaccination Coverage</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={vaccinationData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => entry.name}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {vaccinationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Gender Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => entry.name}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>NCD Prevalence</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ncdData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#006D77" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;

import { useState, useEffect } from 'react';
import { getPatients, deletePatient, Patient } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Search, Plus, FileText, Pencil, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import PatientForm from '@/components/PatientForm';
import PatientDetails from '@/components/PatientDetails';

const Patients = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    filterPatients();
  }, [patients, searchQuery, riskFilter]);

  const loadPatients = () => {
    const data = getPatients();
    setPatients(data);
  };

  const filterPatients = () => {
    let filtered = [...patients];

    if (searchQuery) {
      filtered = filtered.filter(p =>
        p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.phone.includes(searchQuery)
      );
    }

    if (riskFilter !== 'all') {
      filtered = filtered.filter(p => {
        switch (riskFilter) {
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
    }

    setFilteredPatients(filtered);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this patient record?')) {
      deletePatient(id);
      loadPatients();
      toast({
        title: 'Patient Deleted',
        description: 'Patient record has been removed',
      });
    }
  };

  const handleViewDetails = (patient: Patient) => {
    setSelectedPatient(patient);
    setIsDetailsOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Patient Records</h1>
        <p className="text-muted-foreground">Manage and track patient information</p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={riskFilter} onValueChange={setRiskFilter}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="All Risk Levels" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Risk Levels</SelectItem>
            <SelectItem value="vaccinated">Vaccinated</SelectItem>
            <SelectItem value="kid">Kid (0-12)</SelectItem>
            <SelectItem value="teen">Teen (13-19)</SelectItem>
            <SelectItem value="adult">Adult (20-59)</SelectItem>
            <SelectItem value="senior">Senior (60+)</SelectItem>
            <SelectItem value="ncd">Has NCD</SelectItem>
          </SelectContent>
        </Select>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" />
              Add Patient
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Patient</DialogTitle>
            </DialogHeader>
            <PatientForm
              onSuccess={() => {
                setIsAddDialogOpen(false);
                loadPatients();
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Patients List */}
      {filteredPatients.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="w-16 h-16 text-muted-foreground mb-4" />
            <p className="text-lg text-muted-foreground">No patients found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPatients.map((patient) => (
            <Card key={patient.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{patient.fullName}</CardTitle>
                <CardDescription>
                  {patient.age} years • {patient.gender}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm space-y-1">
                  <p><span className="font-medium">Phone:</span> {patient.phone}</p>
                  <p><span className="font-medium">BMI:</span> {patient.bmi}</p>
                  <p><span className="font-medium">Vaccination:</span> {patient.vaccinationStatus}</p>
                </div>
                
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewDetails(patient)}
                    className="flex-1"
                  >
                    <FileText className="w-4 h-4 mr-1" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(patient.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Patient Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedPatient && (
            <PatientDetails
              patient={selectedPatient}
              onClose={() => setIsDetailsOpen(false)}
              onUpdate={loadPatients}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Patients;

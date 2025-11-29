import { useEffect } from 'react';
import { Patient, addAuditLog, getCurrentUser, getSettings } from '@/lib/storage';
import { DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

interface PatientDetailsProps {
  patient: Patient;
  onClose: () => void;
  onUpdate: () => void;
}

const PatientDetails = ({ patient }: PatientDetailsProps) => {
  useEffect(() => {
    const settings = getSettings();
    if (settings.enableAuditLogs) {
      const currentUser = getCurrentUser();
      if (currentUser) {
        addAuditLog({
          action: 'viewed',
          targetType: 'patient',
          targetId: patient.id,
          targetName: patient.fullName,
          userId: currentUser.id,
          username: currentUser.username,
          details: 'Viewed patient record',
        });
      }
    }
  }, [patient.id, patient.fullName]);

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-2xl">{patient.fullName}</DialogTitle>
        <div className="flex gap-2">
          <Badge>{patient.age} years</Badge>
          <Badge>{patient.gender}</Badge>
          <Badge variant={patient.vaccinationStatus === 'Vaccinated' ? 'default' : 'secondary'}>
            {patient.vaccinationStatus}
          </Badge>
        </div>
      </DialogHeader>

      <Tabs defaultValue="personal" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="personal">Personal</TabsTrigger>
          <TabsTrigger value="health">Health Metrics</TabsTrigger>
          <TabsTrigger value="vaccines">Vaccines</TabsTrigger>
          <TabsTrigger value="conditions">Conditions</TabsTrigger>
          <TabsTrigger value="lifestyle">Lifestyle</TabsTrigger>
        </TabsList>

        <TabsContent value="personal" className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium text-muted-foreground">Date of Birth</p>
              <p>{patient.dateOfBirth}</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">Phone</p>
              <p>{patient.phone}</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">Email</p>
              <p>{patient.email || 'N/A'}</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">Occupation</p>
              <p>{patient.occupation || 'N/A'}</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">PhilHealth ID</p>
              <p>{patient.philhealthId || 'N/A'}</p>
            </div>
            <div className="col-span-2">
              <p className="font-medium text-muted-foreground">Address</p>
              <p>{patient.address || 'N/A'}</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="health" className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium text-muted-foreground">Height</p>
              <p>{patient.height} cm</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">Weight</p>
              <p>{patient.weight} kg</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">BMI</p>
              <p className="font-bold text-lg">{patient.bmi}</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">Blood Pressure</p>
              <p>{patient.bloodPressureSystolic}/{patient.bloodPressureDiastolic} mmHg</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">Blood Type</p>
              <p>{patient.bloodType || 'N/A'}</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="vaccines" className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium text-muted-foreground">Status</p>
              <p>{patient.vaccinationStatus}</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">Last Vaccination</p>
              <p>{patient.lastVaccinationDate || 'N/A'}</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">Vaccine Type</p>
              <p>{patient.vaccineType || 'N/A'}</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">Booster Status</p>
              <p>{patient.boosterStatus || 'N/A'}</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="conditions" className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Hypertension</span>
              <Badge variant={patient.hypertension ? 'destructive' : 'secondary'}>
                {patient.hypertension ? 'Yes' : 'No'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Diabetes</span>
              <Badge variant={patient.diabetes ? 'destructive' : 'secondary'}>
                {patient.diabetes ? `Yes (${patient.diabetesType})` : 'No'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Asthma/COPD</span>
              <Badge variant={patient.asthma ? 'destructive' : 'secondary'}>
                {patient.asthma ? 'Yes' : 'No'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Heart Disease</span>
              <Badge variant={patient.heartDisease ? 'destructive' : 'secondary'}>
                {patient.heartDisease ? 'Yes' : 'No'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Cancer History</span>
              <Badge variant={patient.cancer ? 'destructive' : 'secondary'}>
                {patient.cancer ? `Yes (${patient.cancerType})` : 'No'}
              </Badge>
            </div>
            {patient.otherConditions && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Other Conditions</p>
                <p className="text-sm mt-1">{patient.otherConditions}</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="lifestyle" className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium text-muted-foreground">Smoking Status</p>
              <p>{patient.smokingStatus}</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">Physical Activity</p>
              <p>{patient.physicalActivity}</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">Alcohol Consumption</p>
              <p>{patient.alcoholConsumption || 'N/A'}</p>
            </div>
          </div>
          {patient.familyHistory && (
            <div>
              <p className="font-medium text-muted-foreground">Family History</p>
              <p className="text-sm mt-1">{patient.familyHistory}</p>
            </div>
          )}
          {patient.allergies && (
            <div>
              <p className="font-medium text-muted-foreground">Allergies</p>
              <p className="text-sm mt-1">{patient.allergies}</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </>
  );
};

export default PatientDetails;

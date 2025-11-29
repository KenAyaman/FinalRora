import { useState } from 'react';
import { addPatient, updatePatient, calculateBMI, calculateAge, Patient } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';

interface PatientFormProps {
  patient?: Patient;
  onSuccess: () => void;
}

// Function to get BMI status
const getBMIStatus = (height: number, weight: number) => {
  if (!height || !weight) return '';

  const bmi = calculateBMI(height, weight);
  let status = '';

  if (bmi < 16) status = 'Severely Underweight / Malnourished';
  else if (bmi >= 16 && bmi < 18.5) status = 'Underweight / Mild Malnutrition';
  else if (bmi >= 18.5 && bmi < 25) status = 'Normal Weight';
  else if (bmi >= 25 && bmi < 30) status = 'Overweight';
  else if (bmi >= 30) status = 'Obese';

  return `${bmi.toFixed(1)} (${status})`;
};

const PatientForm = ({ patient, onSuccess }: PatientFormProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    fullName: patient?.fullName || '',
    dateOfBirth: patient?.dateOfBirth || '',
    gender: patient?.gender || 'Male',
    phone: patient?.phone || '',
    email: patient?.email || '',
    address: patient?.address || '',
    occupation: patient?.occupation || '',
    philhealthId: patient?.philhealthId || '',
    height: patient?.height || 0,
    weight: patient?.weight || 0,
    bloodPressureSystolic: patient?.bloodPressureSystolic || 0,
    bloodPressureDiastolic: patient?.bloodPressureDiastolic || 0,
    bloodType: patient?.bloodType || '',
    vaccinationStatus: patient?.vaccinationStatus || 'Not Vaccinated',
    lastVaccinationDate: patient?.lastVaccinationDate || '',
    vaccineType: patient?.vaccineType || '',
    boosterStatus: patient?.boosterStatus || '',
    hypertension: patient?.hypertension || false,
    diabetes: patient?.diabetes || false,
    diabetesType: patient?.diabetesType || '',
    asthma: patient?.asthma || false,
    heartDisease: patient?.heartDisease || false,
    cancer: patient?.cancer || false,
    cancerType: patient?.cancerType || '',
    otherConditions: patient?.otherConditions || '',
    smokingStatus: patient?.smokingStatus || 'Never',
    alcoholConsumption: patient?.alcoholConsumption || '',
    physicalActivity: patient?.physicalActivity || 'Moderate',
    familyHistory: patient?.familyHistory || '',
    allergies: patient?.allergies || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const age = calculateAge(formData.dateOfBirth);
    const bmi = calculateBMI(formData.height, formData.weight);
    const bmiStatus = getBMIStatus(formData.height, formData.weight);

    const patientData = {
      ...formData,
      age,
      bmi,
      bmiStatus,
    };

    if (patient) {
      updatePatient(patient.id, patientData);
      toast({ title: 'Patient Updated', description: 'Patient record updated successfully' });
    } else {
      addPatient(patientData as any);
      toast({ title: 'Patient Added', description: 'New patient record created successfully' });
    }

    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Tabs defaultValue="personal" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="personal">Personal</TabsTrigger>
          <TabsTrigger value="health">Health Metrics</TabsTrigger>
          <TabsTrigger value="vaccines">Vaccines</TabsTrigger>
          <TabsTrigger value="conditions">Conditions</TabsTrigger>
          <TabsTrigger value="lifestyle">Lifestyle</TabsTrigger>
        </TabsList>

        {/* Personal Info */}
        <TabsContent value="personal" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth *</Label>
              <Input
                id="dateOfBirth"
                type="date"
                required
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">Gender *</Label>
              <Select value={formData.gender} onValueChange={(value: any) => setFormData({ ...formData, gender: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone *</Label>
              <Input
                id="phone"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="occupation">Occupation</Label>
              <Input
                id="occupation"
                value={formData.occupation}
                onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="philhealthId">PhilHealth ID <span className="text-xs text-muted-foreground">(Optional)</span></Label>
              <Input
                id="philhealthId"
                value={formData.philhealthId}
                onChange={(e) => setFormData({ ...formData, philhealthId: e.target.value })}
                placeholder="12-345678901-2"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
          </div>
        </TabsContent>

        {/* Health Metrics */}
        <TabsContent value="health" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="height">Height (cm) *</Label>
              <Input
                id="height"
                type="number"
                required
                value={formData.height || ''}
                onChange={(e) => setFormData({ ...formData, height: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weight">Weight (kg) *</Label>
              <Input
                id="weight"
                type="number"
                required
                value={formData.weight || ''}
                onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bpSystolic">Blood Pressure Systolic</Label>
              <Input
                id="bpSystolic"
                type="number"
                value={formData.bloodPressureSystolic || ''}
                onChange={(e) => setFormData({ ...formData, bloodPressureSystolic: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bpDiastolic">Blood Pressure Diastolic</Label>
              <Input
                id="bpDiastolic"
                type="number"
                value={formData.bloodPressureDiastolic || ''}
                onChange={(e) => setFormData({ ...formData, bloodPressureDiastolic: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bloodType">Blood Type</Label>
              <Input
                id="bloodType"
                value={formData.bloodType}
                onChange={(e) => setFormData({ ...formData, bloodType: e.target.value })}
              />
            </div>
          </div>
          {formData.height > 0 && formData.weight > 0 && (
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm font-medium">
                BMI & Status: {getBMIStatus(formData.height, formData.weight)}
              </p>
            </div>
          )}
        </TabsContent>

        {/* Vaccines */}
        <TabsContent value="vaccines" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="vaccinationStatus">Vaccination Status</Label>
              <Select
                value={formData.vaccinationStatus}
                onValueChange={(value: any) => setFormData({ ...formData, vaccinationStatus: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Vaccinated">Vaccinated</SelectItem>
                  <SelectItem value="Not Vaccinated">Not Vaccinated</SelectItem>
                  <SelectItem value="Partially Vaccinated">Partially Vaccinated</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastVaccinationDate">Last Vaccination Date</Label>
              <Input
                id="lastVaccinationDate"
                type="date"
                value={formData.lastVaccinationDate}
                onChange={(e) => setFormData({ ...formData, lastVaccinationDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="vaccineType">Vaccine Type</Label>
              <Input
                id="vaccineType"
                value={formData.vaccineType}
                onChange={(e) => setFormData({ ...formData, vaccineType: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="boosterStatus">Booster Status</Label>
              <Input
                id="boosterStatus"
                value={formData.boosterStatus}
                onChange={(e) => setFormData({ ...formData, boosterStatus: e.target.value })}
              />
            </div>
          </div>
        </TabsContent>

        {/* Conditions */}
        <TabsContent value="conditions" className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="hypertension"
                checked={formData.hypertension}
                onCheckedChange={(checked) => setFormData({ ...formData, hypertension: checked as boolean })}
              />
              <Label htmlFor="hypertension">Hypertension</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="diabetes"
                checked={formData.diabetes}
                onCheckedChange={(checked) => setFormData({ ...formData, diabetes: checked as boolean })}
              />
              <Label htmlFor="diabetes">Diabetes</Label>
            </div>
            {formData.diabetes && (
              <div className="ml-6 space-y-2">
                <Label htmlFor="diabetesType">Diabetes Type</Label>
                <Input
                  id="diabetesType"
                  value={formData.diabetesType}
                  onChange={(e) => setFormData({ ...formData, diabetesType: e.target.value })}
                />
              </div>
            )}

            <div className="flex items-center space-x-2">
              <Checkbox
                id="asthma"
                checked={formData.asthma}
                onCheckedChange={(checked) => setFormData({ ...formData, asthma: checked as boolean })}
              />
              <Label htmlFor="asthma">Asthma/COPD</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="heartDisease"
                checked={formData.heartDisease}
                onCheckedChange={(checked) => setFormData({ ...formData, heartDisease: checked as boolean })}
              />
              <Label htmlFor="heartDisease">Heart Disease</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="cancer"
                checked={formData.cancer}
                onCheckedChange={(checked) => setFormData({ ...formData, cancer: checked as boolean })}
              />
              <Label htmlFor="cancer">Cancer History</Label>
            </div>
            {formData.cancer && (
              <div className="ml-6 space-y-2">
                <Label htmlFor="cancerType">Cancer Type</Label>
                <Input
                  id="cancerType"
                  value={formData.cancerType}
                  onChange={(e) => setFormData({ ...formData, cancerType: e.target.value })}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="otherConditions">Other Chronic Conditions</Label>
              <Textarea
                id="otherConditions"
                value={formData.otherConditions}
                onChange={(e) => setFormData({ ...formData, otherConditions: e.target.value })}
              />
            </div>
          </div>
        </TabsContent>

        {/* Lifestyle */}
        <TabsContent value="lifestyle" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="smokingStatus">Smoking Status</Label>
              <Select
                value={formData.smokingStatus}
                onValueChange={(value: any) => setFormData({ ...formData, smokingStatus: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Current">Current</SelectItem>
                  <SelectItem value="Former">Former</SelectItem>
                  <SelectItem value="Never">Never</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="physicalActivity">Physical Activity</Label>
              <Select
                value={formData.physicalActivity}
                onValueChange={(value: any) => setFormData({ ...formData, physicalActivity: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sedentary">Sedentary</SelectItem>
                  <SelectItem value="Moderate">Moderate</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="alcoholConsumption">Alcohol Consumption</Label>
            <Input
              id="alcoholConsumption"
              value={formData.alcoholConsumption}
              onChange={(e) => setFormData({ ...formData, alcoholConsumption: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="familyHistory">Family Medical History</Label>
            <Textarea
              id="familyHistory"
              value={formData.familyHistory}
              onChange={(e) => setFormData({ ...formData, familyHistory: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="allergies">Allergies</Label>
            <Textarea
              id="allergies"
              value={formData.allergies}
              onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
            />
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="submit" className="bg-primary hover:bg-primary/90">
          {patient ? 'Update Patient' : 'Add Patient'}
        </Button>
      </div>
    </form>
  );
};

export default PatientForm;

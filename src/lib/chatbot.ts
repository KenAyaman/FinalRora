import { getPatients } from './storage';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export class OfflineChatbot {
  private getAnalytics() {
    const patients = getPatients();
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    return {
      total: patients.length,
      lastWeek: patients.filter(p => new Date(p.createdAt || '') > oneWeekAgo).length,
      lastMonth: patients.filter(p => new Date(p.createdAt || '') > oneMonthAgo).length,
      vaccinated: patients.filter(p => p.vaccinationStatus === 'Vaccinated').length,
      partiallyVaccinated: patients.filter(p => p.vaccinationStatus === 'Partially Vaccinated').length,
      notVaccinated: patients.filter(p => p.vaccinationStatus === 'Not Vaccinated').length,
      withNCDs: patients.filter(p => p.hypertension || p.diabetes || p.asthma || p.heartDisease || p.cancer).length,
      hypertension: patients.filter(p => p.hypertension).length,
      diabetes: patients.filter(p => p.diabetes).length,
      asthma: patients.filter(p => p.asthma).length,
      heartDisease: patients.filter(p => p.heartDisease).length,
      cancer: patients.filter(p => p.cancer).length,
      male: patients.filter(p => p.gender === 'Male').length,
      female: patients.filter(p => p.gender === 'Female').length,
      kids: patients.filter(p => p.age < 13).length,
      teens: patients.filter(p => p.age >= 13 && p.age < 20).length,
      adults: patients.filter(p => p.age >= 20 && p.age < 60).length,
      seniors: patients.filter(p => p.age >= 60).length,
      averageAge: patients.length > 0 ? Math.round(patients.reduce((sum, p) => sum + p.age, 0) / patients.length) : 0,
    };
  }

  public processQuery(query: string): string {
    const lowerQuery = query.toLowerCase();
    const analytics = this.getAnalytics();

    // Greeting patterns
    if (/(hi|hello|hey|greetings)/i.test(lowerQuery)) {
      return "Hello! 👋 I'm your Health Analytics Assistant. I can help you understand patient statistics. Try asking me about:\n• Total patients\n• Vaccination rates\n• Disease statistics\n• Age group distribution\n• Recent patient registrations";
    }

    // Help patterns
    if (/(help|what can you|capabilities)/i.test(lowerQuery)) {
      return "I can answer questions about:\n\n📊 **Patient Statistics**\n• Total number of patients\n• Patients registered last week/month\n\n💉 **Vaccination Data**\n• Vaccination coverage rates\n• Partially/fully vaccinated counts\n\n🏥 **Health Conditions**\n• NCD prevalence (Hypertension, Diabetes, etc.)\n• Disease-specific counts\n\n👥 **Demographics**\n• Age group distribution (Kids, Teens, Adults, Seniors)\n• Gender distribution\n• Average age\n\nJust ask me in natural language!";
    }

    // Total patients
    if (/(total|how many|number of) patient/i.test(lowerQuery)) {
      return `We currently have **${analytics.total} patients** registered in the system.`;
    }

    // Last week patients
    if (/(last week|past week|this week)/i.test(lowerQuery) && /patient/i.test(lowerQuery)) {
      return `**${analytics.lastWeek} patients** were registered in the last 7 days.`;
    }

    // Last month patients
    if (/(last month|past month|this month)/i.test(lowerQuery) && /patient/i.test(lowerQuery)) {
      return `**${analytics.lastMonth} patients** were registered in the last 30 days.`;
    }

    // Vaccination queries
    if (/vaccinat/i.test(lowerQuery)) {
      const vaccinationRate = analytics.total > 0 
        ? ((analytics.vaccinated / analytics.total) * 100).toFixed(1)
        : 0;
      
      return `📊 **Vaccination Status:**\n\n✅ Fully Vaccinated: **${analytics.vaccinated}** (${vaccinationRate}%)\n⚠️ Partially Vaccinated: **${analytics.partiallyVaccinated}**\n❌ Not Vaccinated: **${analytics.notVaccinated}**\n\nOverall coverage: **${vaccinationRate}%** of patients are fully vaccinated.`;
    }

    // NCD queries
    if (/(ncd|non.communicable|chronic|disease)/i.test(lowerQuery) && !/(heart|diabetes|hypertension|cancer|asthma)/i.test(lowerQuery)) {
      return `🏥 **Non-Communicable Diseases (NCDs):**\n\n• Patients with NCDs: **${analytics.withNCDs}**\n• Hypertension: **${analytics.hypertension}**\n• Diabetes: **${analytics.diabetes}**\n• Asthma: **${analytics.asthma}**\n• Heart Disease: **${analytics.heartDisease}**\n• Cancer: **${analytics.cancer}**`;
    }

    // Specific disease queries
    if (/hypertension|blood pressure/i.test(lowerQuery)) {
      return `**${analytics.hypertension}** patients have hypertension (${analytics.total > 0 ? ((analytics.hypertension / analytics.total) * 100).toFixed(1) : 0}% of total patients).`;
    }

    if (/diabetes/i.test(lowerQuery)) {
      return `**${analytics.diabetes}** patients have diabetes (${analytics.total > 0 ? ((analytics.diabetes / analytics.total) * 100).toFixed(1) : 0}% of total patients).`;
    }

    if (/asthma/i.test(lowerQuery)) {
      return `**${analytics.asthma}** patients have asthma (${analytics.total > 0 ? ((analytics.asthma / analytics.total) * 100).toFixed(1) : 0}% of total patients).`;
    }

    if (/heart disease|cardiac/i.test(lowerQuery)) {
      return `**${analytics.heartDisease}** patients have heart disease (${analytics.total > 0 ? ((analytics.heartDisease / analytics.total) * 100).toFixed(1) : 0}% of total patients).`;
    }

    if (/cancer/i.test(lowerQuery)) {
      return `**${analytics.cancer}** patients have a cancer history (${analytics.total > 0 ? ((analytics.cancer / analytics.total) * 100).toFixed(1) : 0}% of total patients).`;
    }

    // Age group queries
    if (/(age|kid|teen|adult|senior|elderly)/i.test(lowerQuery)) {
      return `👥 **Age Group Distribution:**\n\n👶 Kids (0-12): **${analytics.kids}**\n🧑 Teens (13-19): **${analytics.teens}**\n👨 Adults (20-59): **${analytics.adults}**\n👴 Seniors (60+): **${analytics.seniors}**\n\n📈 Average Age: **${analytics.averageAge} years**`;
    }

    // Gender queries
    if (/gender|male|female/i.test(lowerQuery)) {
      return `👥 **Gender Distribution:**\n\n♂️ Male: **${analytics.male}**\n♀️ Female: **${analytics.female}**\n🔹 Other: **${analytics.total - analytics.male - analytics.female}**`;
    }

    // Average age query
    if (/average age/i.test(lowerQuery)) {
      return `The average age of all patients is **${analytics.averageAge} years**.`;
    }

    // Summary/overview queries
    if (/(summary|overview|report|statistics)/i.test(lowerQuery)) {
      const vaccinationRate = analytics.total > 0 
        ? ((analytics.vaccinated / analytics.total) * 100).toFixed(1)
        : 0;

      return `📊 **Health System Overview:**\n\n**Total Patients:** ${analytics.total}\n**Recent Activity:** ${analytics.lastWeek} new patients this week\n\n**Vaccination Coverage:** ${vaccinationRate}%\n• Fully Vaccinated: ${analytics.vaccinated}\n• Partially Vaccinated: ${analytics.partiallyVaccinated}\n• Not Vaccinated: ${analytics.notVaccinated}\n\n**NCDs:** ${analytics.withNCDs} patients\n• Hypertension: ${analytics.hypertension}\n• Diabetes: ${analytics.diabetes}\n• Asthma: ${analytics.asthma}\n\n**Demographics:**\n• Average Age: ${analytics.averageAge} years\n• Male: ${analytics.male} | Female: ${analytics.female}`;
    }

    // Default fallback
    return "I'm not sure I understood that question. 🤔\n\nTry asking me about:\n• Total number of patients\n• Patients registered last week\n• Vaccination rates\n• Disease statistics (NCDs, hypertension, diabetes, etc.)\n• Age groups or gender distribution\n\nType 'help' to see all available queries!";
  }
}

export const chatbot = new OfflineChatbot();

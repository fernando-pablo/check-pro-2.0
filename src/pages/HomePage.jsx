import AppShell from '../components/layout/AppShell'
import PageHeader from '../components/layout/PageHeader'
import ChecklistForm from '../components/checklist/ChecklistForm'

export default function HomePage() {
    return (
        <AppShell>
            <PageHeader
                title="ChequePro 2.0"
                subtitle="Checklist digital para coleta de dados de equipamentos"
            />
            <ChecklistForm />
        </AppShell>
    )
}
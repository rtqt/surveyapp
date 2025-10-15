import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download, Trash2, FileSpreadsheet, Eye } from 'lucide-react';
import { db, Response, Survey } from '@/db/database';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

const Responses = () => {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [selectedSurveyId, setSelectedSurveyId] = useState<string>('');
  const [responses, setResponses] = useState<Response[]>([]);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [viewResponse, setViewResponse] = useState<Response | null>(null);
  const [viewSurvey, setViewSurvey] = useState<Survey | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadSurveys();
  }, []);

  useEffect(() => {
    if (selectedSurveyId) {
      loadResponses(parseInt(selectedSurveyId));
    }
  }, [selectedSurveyId]);

  const loadSurveys = async () => {
    const allSurveys = await db.surveys.toArray();
    setSurveys(allSurveys);
    if (allSurveys.length > 0) {
      setSelectedSurveyId(allSurveys[0].id!.toString());
    }
  };

  const loadResponses = async (surveyId: number) => {
    const surveyResponses = await db.responses.where('surveyId').equals(surveyId).toArray();
    setResponses(surveyResponses.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
  };

  const handleDelete = async () => {
    if (deleteId) {
      await db.responses.delete(deleteId);
      toast({
        title: 'Response deleted',
        description: 'The response has been removed',
      });
      loadResponses(parseInt(selectedSurveyId));
      setDeleteId(null);
    }
  };

  const handleView = async (response: Response) => {
    const survey = await db.surveys.get(response.surveyId);
    setViewSurvey(survey || null);
    setViewResponse(response);
  };

  const exportToCSV = async () => {
    if (!selectedSurveyId) return;

    const survey = surveys.find((s) => s.id === parseInt(selectedSurveyId));
    if (!survey || responses.length === 0) {
      toast({
        title: 'No data to export',
        description: 'Please select a survey with responses',
        variant: 'destructive',
      });
      return;
    }

    // Create CSV header
    const headers = ['Response ID', 'Respondent', 'Date', ...survey.questions.map((q) => q.question)];
    const csvRows = [headers.join(',')];

    // Add data rows
    responses.forEach((response) => {
      const row = [
        response.id,
        response.respondentName || 'Anonymous',
        format(response.createdAt, 'yyyy-MM-dd HH:mm'),
        ...survey.questions.map((q) => {
          const answer = response.answers[q.id];
          if (Array.isArray(answer)) return `"${answer.join(', ')}"`;
          if (typeof answer === 'string' && answer.includes(',')) return `"${answer}"`;
          return answer || '';
        }),
      ];
      csvRows.push(row.join(','));
    });

    // Download CSV
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${survey.title.replace(/\s+/g, '_')}_responses_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: 'Export successful',
      description: 'Responses exported to CSV',
    });
  };

  if (surveys.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-muted-foreground">No surveys created yet</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Survey Responses</h2>
          <p className="text-muted-foreground mt-1">View and export collected responses</p>
        </div>
      </div>

      <Card className="p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="text-sm font-medium mb-2 block">Select Survey</label>
            <Select value={selectedSurveyId} onValueChange={setSelectedSurveyId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {surveys.map((survey) => (
                  <SelectItem key={survey.id} value={survey.id!.toString()}>
                    {survey.title} ({responses.filter((r) => r.surveyId === survey.id).length}{' '}
                    responses)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={exportToCSV} className="gap-2 mt-6">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </Card>

      {responses.length === 0 ? (
        <Card className="p-12 text-center">
          <FileSpreadsheet className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No responses recorded yet</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {responses.map((response, index) => (
            <motion.div
              key={response.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">
                      {response.respondentName || 'Anonymous Response'}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {format(response.createdAt, 'MMM d, yyyy • h:mm a')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleView(response)}>
                      <Eye className="w-4 h-4 mr-2" />
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteId(response.id!)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Response?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this response. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={viewResponse !== null} onOpenChange={() => setViewResponse(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{viewResponse?.respondentName || 'Anonymous Response'}</DialogTitle>
            <DialogDescription>
              {viewResponse && format(viewResponse.createdAt, 'MMM d, yyyy • h:mm a')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            {viewSurvey?.questions.map((question) => (
              <div key={question.id} className="border-b border-border pb-4 last:border-0">
                <p className="font-medium text-foreground mb-2">{question.question}</p>
                <p className="text-muted-foreground">
                  {Array.isArray(viewResponse?.answers[question.id])
                    ? viewResponse?.answers[question.id].join(', ')
                    : viewResponse?.answers[question.id] || 'No answer'}
                </p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Responses;

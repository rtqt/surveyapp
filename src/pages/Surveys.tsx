import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FileText, Trash2, Edit } from 'lucide-react';
import { motion } from 'framer-motion';
import { db, Survey } from '@/db/database';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

const Surveys = () => {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadSurveys();
  }, []);

  const loadSurveys = async () => {
    const allSurveys = await db.surveys.toArray();
    setSurveys(allSurveys.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
  };

  const handleDelete = async () => {
    if (deleteId) {
      await db.surveys.delete(deleteId);
      await db.responses.where('surveyId').equals(deleteId).delete();
      toast({
        title: 'Survey deleted',
        description: 'The survey and all its responses have been removed.',
      });
      loadSurveys();
      setDeleteId(null);
    }
  };

  if (surveys.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-6">
            <FileText className="w-12 h-12 text-primary-foreground" />
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-2">No surveys yet</h2>
          <p className="text-muted-foreground mb-8 max-w-md">
            Create your first survey to start collecting responses
          </p>
          <Link to="/create">
            <Button size="lg" className="gap-2">
              <Plus className="w-5 h-5" />
              Create Survey
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Your Surveys</h2>
          <p className="text-muted-foreground mt-1">Manage and view all your surveys</p>
        </div>
        <Link to="/create">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            New Survey
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {surveys.map((survey, index) => (
          <motion.div
            key={survey.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-1">{survey.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {survey.description || 'No description'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                <span>{survey.questions.length} questions</span>
                <span>•</span>
                <span>{format(survey.createdAt, 'MMM d, yyyy')}</span>
              </div>

              <div className="flex gap-2">
                <Link to={`/record/${survey.id}`} className="flex-1">
                  <Button variant="default" className="w-full">
                    Record Response
                  </Button>
                </Link>
                <Link to={`/edit/${survey.id}`}>
                  <Button variant="outline" size="icon">
                    <Edit className="w-4 h-4" />
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setDeleteId(survey.id!)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Survey?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the survey and all associated responses. This action
              cannot be undone.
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
    </div>
  );
};

export default Surveys;

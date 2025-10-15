import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { db, Survey, Question } from '@/db/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const RecordResponse = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [respondentName, setRespondentName] = useState('');
  const [answers, setAnswers] = useState<Record<string, any>>({});

  useEffect(() => {
    if (id) {
      loadSurvey(parseInt(id));
    }
  }, [id]);

  const loadSurvey = async (surveyId: number) => {
    const survey = await db.surveys.get(surveyId);
    if (survey) {
      setSurvey(survey);
    }
  };

  const updateAnswer = (questionId: string, value: any) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  const handleSubmit = async () => {
    if (!survey) return;

    // Validate required fields
    const missingRequired = survey.questions
      .filter((q) => q.required && !answers[q.id])
      .map((q) => q.question);

    if (missingRequired.length > 0) {
      toast({
        title: 'Missing required fields',
        description: `Please answer: ${missingRequired.join(', ')}`,
        variant: 'destructive',
      });
      return;
    }

    await db.responses.add({
      surveyId: survey.id!,
      answers,
      respondentName: respondentName || undefined,
      createdAt: new Date(),
    });

    toast({
      title: 'Response recorded',
      description: 'The survey response has been saved successfully',
    });

    navigate('/responses');
  };

  const renderQuestion = (question: Question, index: number) => {
    const answer = answers[question.id];

    return (
      <motion.div
        key={question.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <Card className="p-6">
          <Label className="text-base font-medium flex items-center gap-2 mb-4">
            <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">
              {index + 1}
            </span>
            {question.question}
            {question.required && <span className="text-destructive">*</span>}
          </Label>

          {question.type === 'text' && (
            <Textarea
              value={answer || ''}
              onChange={(e) => updateAnswer(question.id, e.target.value)}
              placeholder="Enter your answer"
              rows={3}
            />
          )}

          {question.type === 'choice' && (
            <RadioGroup value={answer} onValueChange={(val) => updateAnswer(question.id, val)}>
              {question.options?.map((option, idx) => (
                <div key={idx} className="flex items-center space-x-2">
                  <RadioGroupItem value={option} id={`${question.id}-${idx}`} />
                  <Label htmlFor={`${question.id}-${idx}`} className="font-normal cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          )}

          {question.type === 'checklist' && (
            <div className="space-y-2">
              {question.options?.map((option, idx) => (
                <div key={idx} className="flex items-center space-x-2">
                  <Checkbox
                    id={`${question.id}-${idx}`}
                    checked={answer?.includes(option)}
                    onCheckedChange={(checked) => {
                      const current = answer || [];
                      const updated = checked
                        ? [...current, option]
                        : current.filter((v: string) => v !== option);
                      updateAnswer(question.id, updated);
                    }}
                  />
                  <Label htmlFor={`${question.id}-${idx}`} className="font-normal cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          )}

          {question.type === 'number' && (
            <Input
              type="number"
              value={answer || ''}
              onChange={(e) => updateAnswer(question.id, e.target.value)}
              placeholder="Enter a number"
              min={question.min}
              max={question.max}
            />
          )}

          {question.type === 'date' && (
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !answer && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {answer ? format(new Date(answer), 'PPP') : 'Pick a date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={answer ? new Date(answer) : undefined}
                  onSelect={(date) => updateAnswer(question.id, date?.toISOString())}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          )}

          {question.type === 'rating' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{question.min || 0}</span>
                <span className="font-medium text-lg text-foreground">{answer || question.min || 0}</span>
                <span>{question.max || 10}</span>
              </div>
              <Slider
                value={[answer || question.min || 0]}
                onValueChange={(val) => updateAnswer(question.id, val[0])}
                min={question.min || 0}
                max={question.max || 10}
                step={1}
              />
            </div>
          )}
        </Card>
      </motion.div>
    );
  };

  if (!survey) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">Loading survey...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">{survey.title}</h2>
          {survey.description && (
            <p className="text-muted-foreground">{survey.description}</p>
          )}
        </div>

        <Card className="p-6 mb-6">
          <Label htmlFor="respondent">Respondent Name (Optional)</Label>
          <Input
            id="respondent"
            value={respondentName}
            onChange={(e) => setRespondentName(e.target.value)}
            placeholder="Enter respondent name"
            className="mt-1"
          />
        </Card>

        <div className="space-y-6 mb-8">
          {survey.questions.map((question, index) => renderQuestion(question, index))}
        </div>

        <div className="flex gap-4">
          <Button onClick={handleSubmit} className="flex-1">
            Submit Response
          </Button>
          <Button variant="outline" onClick={() => navigate('/')}>
            Cancel
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default RecordResponse;

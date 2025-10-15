import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { motion, Reorder } from 'framer-motion';
import { db, Question } from '@/db/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

const questionTypes = [
  { value: 'text', label: 'Text' },
  { value: 'choice', label: 'Multiple Choice' },
  { value: 'checklist', label: 'Checklist' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date' },
  { value: 'rating', label: 'Rating' },
];

const CreateSurvey = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);

  useEffect(() => {
    if (id) {
      loadSurvey(parseInt(id));
    }
  }, [id]);

  const loadSurvey = async (surveyId: number) => {
    const survey = await db.surveys.get(surveyId);
    if (survey) {
      setTitle(survey.title);
      setDescription(survey.description);
      setQuestions(survey.questions);
    }
  };

  const addQuestion = () => {
    const newQuestion: Question = {
      id: crypto.randomUUID(),
      type: 'text',
      question: '',
      required: false,
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    setQuestions(questions.map((q) => (q.id === id ? { ...q, ...updates } : q)));
  };

  const deleteQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const addOption = (questionId: string) => {
    const question = questions.find((q) => q.id === questionId);
    if (question) {
      updateQuestion(questionId, {
        options: [...(question.options || []), ''],
      });
    }
  };

  const updateOption = (questionId: string, index: number, value: string) => {
    const question = questions.find((q) => q.id === questionId);
    if (question && question.options) {
      const newOptions = [...question.options];
      newOptions[index] = value;
      updateQuestion(questionId, { options: newOptions });
    }
  };

  const deleteOption = (questionId: string, index: number) => {
    const question = questions.find((q) => q.id === questionId);
    if (question && question.options) {
      updateQuestion(questionId, {
        options: question.options.filter((_, i) => i !== index),
      });
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: 'Title required',
        description: 'Please enter a survey title',
        variant: 'destructive',
      });
      return;
    }

    if (questions.length === 0) {
      toast({
        title: 'No questions',
        description: 'Please add at least one question',
        variant: 'destructive',
      });
      return;
    }

    const survey = {
      title,
      description,
      questions,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (id) {
      await db.surveys.update(parseInt(id), survey);
      toast({ title: 'Survey updated successfully' });
    } else {
      await db.surveys.add(survey);
      toast({ title: 'Survey created successfully' });
    }

    navigate('/');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-3xl font-bold text-foreground mb-2">
          {id ? 'Edit Survey' : 'Create New Survey'}
        </h2>
        <p className="text-muted-foreground mb-8">
          Build your survey by adding questions and configuring options
        </p>

        <Card className="p-6 mb-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Survey Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter survey title"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter survey description (optional)"
                className="mt-1"
                rows={3}
              />
            </div>
          </div>
        </Card>

        <Reorder.Group axis="y" values={questions} onReorder={setQuestions}>
          {questions.map((question, index) => (
            <Reorder.Item key={question.id} value={question}>
              <Card className="p-6 mb-4">
                <div className="flex items-start gap-4">
                  <GripVertical className="w-5 h-5 text-muted-foreground mt-2 cursor-move" />
                  <div className="flex-1 space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="flex-1">
                        <Label>Question {index + 1} *</Label>
                        <Input
                          value={question.question}
                          onChange={(e) =>
                            updateQuestion(question.id, { question: e.target.value })
                          }
                          placeholder="Enter your question"
                          className="mt-1"
                        />
                      </div>
                      <div className="w-48">
                        <Label>Type</Label>
                        <Select
                          value={question.type}
                          onValueChange={(value: any) =>
                            updateQuestion(question.id, { type: value })
                          }
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {questionTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {(question.type === 'choice' || question.type === 'checklist') && (
                      <div>
                        <Label>Options</Label>
                        <div className="space-y-2 mt-2">
                          {question.options?.map((option, optIndex) => (
                            <div key={optIndex} className="flex gap-2">
                              <Input
                                value={option}
                                onChange={(e) =>
                                  updateOption(question.id, optIndex, e.target.value)
                                }
                                placeholder={`Option ${optIndex + 1}`}
                              />
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => deleteOption(question.id, optIndex)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => addOption(question.id)}
                            className="w-full"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Option
                          </Button>
                        </div>
                      </div>
                    )}

                    {(question.type === 'number' || question.type === 'rating') && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Minimum</Label>
                          <Input
                            type="number"
                            value={question.min || ''}
                            onChange={(e) =>
                              updateQuestion(question.id, { min: parseInt(e.target.value) || 0 })
                            }
                            placeholder="Min value"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Maximum</Label>
                          <Input
                            type="number"
                            value={question.max || ''}
                            onChange={(e) =>
                              updateQuestion(question.id, { max: parseInt(e.target.value) || 10 })
                            }
                            placeholder="Max value"
                            className="mt-1"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={question.required}
                          onCheckedChange={(checked) =>
                            updateQuestion(question.id, { required: checked })
                          }
                        />
                        <Label>Required</Label>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteQuestion(question.id)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </Reorder.Item>
          ))}
        </Reorder.Group>

        <Button variant="outline" onClick={addQuestion} className="w-full mb-6">
          <Plus className="w-4 h-4 mr-2" />
          Add Question
        </Button>

        <div className="flex gap-4">
          <Button onClick={handleSave} className="flex-1">
            {id ? 'Update Survey' : 'Create Survey'}
          </Button>
          <Button variant="outline" onClick={() => navigate('/')}>
            Cancel
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default CreateSurvey;

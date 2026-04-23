import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import questionsData from '@/questions.json';
import { ChevronRight, ChevronLeft, CheckCircle2, XCircle } from 'lucide-react';

interface Question {
  question: string;
  options: Array<{ id: string; text: string }>;
  answer: string;
  explanation: string;
}

interface UserAnswer {
  questionIndex: number;
  selectedAnswer: string | null;
}

export default function Quiz() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  const questions: Question[] = questionsData;
  const currentQuestion = questions[currentQuestionIndex];

  // Initialize user answers array on mount
  useEffect(() => {
    setUserAnswers(
      questions.map((_, idx) => ({
        questionIndex: idx,
        selectedAnswer: null,
      }))
    );
  }, [questions.length]);

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
    const updatedAnswers = [...userAnswers];
    updatedAnswers[currentQuestionIndex].selectedAnswer = answer;
    setUserAnswers(updatedAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(userAnswers[currentQuestionIndex + 1].selectedAnswer);
      window.scrollTo(0, 0);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      setSelectedAnswer(userAnswers[currentQuestionIndex - 1].selectedAnswer);
      window.scrollTo(0, 0);
    }
  };

  const handleSubmit = () => {
    setQuizSubmitted(true);
    window.scrollTo(0, 0);
  };

  const calculateScore = () => {
    let correct = 0;
    userAnswers.forEach((answer, idx) => {
      if (answer.selectedAnswer === questions[idx].answer) {
        correct++;
      }
    });
    return correct;
  };

  const getWrongAnswers = () => {
    if (!userAnswers || userAnswers.length === 0) return [];
    return userAnswers
      .map((answer, idx) => ({
        questionIndex: idx,
        question: questions[idx].question,
        userAnswer: answer.selectedAnswer,
        correctAnswer: questions[idx].answer,
        explanation: questions[idx].explanation,
        options: questions[idx].options,
      }))
      .filter(
        (item) =>
          item.userAnswer !== null && item.userAnswer !== item.correctAnswer
      );
  };

  if (quizSubmitted) {
    const score = calculateScore();
    const wrongAnswers = getWrongAnswers();
    const percentage = Math.round((score / questions.length) * 100);

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-6 px-4 md:py-12">
        <div className="max-w-3xl mx-auto">
          {/* Score Card */}
          <Card className="mb-8 p-6 md:p-8 text-center shadow-xl border-0">
            <h1 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900">
              Quiz Completed! 🎉
            </h1>
            <div className="mb-6">
              <div className="text-5xl md:text-6xl font-bold text-blue-600 mb-2">
                {score}/{questions.length}
              </div>
              <div className="text-xl md:text-2xl text-slate-600 mb-4">
                {percentage}% Correct
              </div>
              <Progress value={percentage} className="h-3" />
            </div>
            <p className="text-base md:text-lg text-slate-600 mb-6">
              {percentage >= 80
                ? '🎉 Excellent performance! Keep it up!'
                : percentage >= 60
                ? '👍 Good job! Review the incorrect answers to improve.'
                : '📚 Keep practicing! Review all the answers below.'}
            </p>
            <Button
              onClick={() => {
                setCurrentQuestionIndex(0);
                setQuizSubmitted(false);
                setSelectedAnswer(null);
                setUserAnswers(
                  questions.map((_, idx) => ({
                    questionIndex: idx,
                    selectedAnswer: null,
                  }))
                );
              }}
              className="bg-blue-600 hover:bg-blue-700 w-full md:w-auto text-base md:text-lg py-3 md:py-4 px-6 md:px-8"
            >
              Retake Quiz
            </Button>
          </Card>

          {/* Wrong Answers Review */}
          {wrongAnswers.length > 0 && (
            <div className="space-y-4 md:space-y-6">
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">
                Questions to Review ({wrongAnswers.length})
              </h2>
              {wrongAnswers.map((item, idx) => {
                const userAnswerText = item.options.find(
                  (opt) => opt.id === item.userAnswer
                )?.text;
                const correctAnswerText = item.options.find(
                  (opt) => opt.id === item.correctAnswer
                )?.text;

                return (
                  <Card key={idx} className="p-4 md:p-6 border-l-4 border-l-red-500 shadow-md">
                    <div className="flex items-start gap-3 md:gap-4 mb-4">
                      <XCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base md:text-lg font-semibold text-slate-900 mb-3">
                          Question {item.questionIndex + 1}
                        </h3>
                        <p className="text-sm md:text-base text-slate-700 mb-4 break-words">
                          {item.question}
                        </p>

                        <div className="space-y-3 mb-4">
                          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                            <p className="text-xs md:text-sm font-semibold text-red-900 mb-1">
                              Your Answer (Wrong):
                            </p>
                            <p className="text-sm md:text-base text-red-800 break-words">
                              {userAnswerText}
                            </p>
                          </div>
                          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                            <p className="text-xs md:text-sm font-semibold text-green-900 mb-1">
                              Correct Answer:
                            </p>
                            <p className="text-sm md:text-base text-green-800 break-words">
                              {correctAnswerText}
                            </p>
                          </div>
                        </div>

                        {item.explanation && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                            <p className="text-xs md:text-sm font-semibold text-blue-900 mb-1">
                              Explanation:
                            </p>
                            <p className="text-xs md:text-sm text-blue-800 break-words">
                              {item.explanation}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {wrongAnswers.length === 0 && (
            <Card className="p-8 text-center bg-green-50 border-green-200 shadow-lg">
              <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h2 className="text-2xl md:text-3xl font-bold text-green-900 mb-2">
                Perfect Score!
              </h2>
              <p className="text-base md:text-lg text-green-700">
                You answered all questions correctly. Excellent work!
              </p>
            </Card>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-4 md:py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
            NPTEL IoT Quiz
          </h1>
          <p className="text-sm md:text-base text-slate-600">
            Test your knowledge with 179 IoT MCQs
          </p>
        </div>

        {/* Progress */}
        <Card className="mb-6 p-4 bg-white shadow-md border-0">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs md:text-sm font-semibold text-slate-700">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <span className="text-xs md:text-sm text-slate-600">
              {Math.round(
                ((currentQuestionIndex + 1) / questions.length) * 100
              )}
              %
            </span>
          </div>
          <Progress
            value={((currentQuestionIndex + 1) / questions.length) * 100}
            className="h-2"
          />
        </Card>

        {/* Question Card */}
        <Card className="mb-6 md:mb-8 p-5 md:p-8 shadow-lg border-0">
          <h2 className="text-lg md:text-2xl font-bold text-slate-900 mb-6 md:mb-8 leading-relaxed">
            {currentQuestion.question}
          </h2>

          {/* Options */}
          <RadioGroup value={selectedAnswer || ''} onValueChange={handleAnswerSelect}>
            <div className="space-y-3 md:space-y-4">
              {currentQuestion.options.map((option) => (
                <div
                  key={option.id}
                  className={`flex items-start space-x-3 p-4 md:p-5 rounded-lg border-2 transition-all cursor-pointer ${
                    selectedAnswer === option.id
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm'
                  }`}
                >
                  <RadioGroupItem 
                    value={option.id} 
                    id={option.id}
                    className="mt-1 flex-shrink-0"
                  />
                  <Label
                    htmlFor={option.id}
                    className="flex-1 cursor-pointer text-base md:text-lg font-medium text-slate-900 leading-relaxed break-words"
                  >
                    {option.text}
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex gap-3 md:gap-4 mb-8">
          <Button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            variant="outline"
            className="flex-1 md:flex-none flex items-center justify-center gap-2 py-3 md:py-4 px-4 md:px-6 text-base md:text-lg font-semibold"
          >
            <ChevronLeft className="w-5 h-5" />
            <span className="hidden md:inline">Previous</span>
          </Button>

          {currentQuestionIndex === questions.length - 1 ? (
            <Button
              onClick={handleSubmit}
              className="flex-1 md:flex-none bg-green-600 hover:bg-green-700 flex items-center justify-center gap-2 py-3 md:py-4 px-4 md:px-6 text-base md:text-lg font-semibold"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span className="hidden md:inline">Submit Quiz</span>
              <span className="md:hidden">Submit</span>
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 flex items-center justify-center gap-2 py-3 md:py-4 px-4 md:px-6 text-base md:text-lg font-semibold"
            >
              <span className="hidden md:inline">Next</span>
              <span className="md:hidden">Next</span>
              <ChevronRight className="w-5 h-5" />
            </Button>
          )}
        </div>

        {/* Question Indicator - Horizontal Scrollable on Mobile */}
        <div className="pt-6 border-t border-slate-200">
          <p className="text-xs md:text-sm text-slate-600 mb-3 font-semibold">
            Questions Answered: {userAnswers.filter((a) => a.selectedAnswer).length}/{questions.length}
          </p>
          <div className="overflow-x-auto pb-2">
            <div className="flex gap-2 min-w-min">
              {questions.map((_, idx) => {
                const isAnswered = userAnswers && userAnswers[idx] && userAnswers[idx].selectedAnswer !== null;
                const isCurrent = idx === currentQuestionIndex;

                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setCurrentQuestionIndex(idx);
                      setSelectedAnswer(userAnswers[idx].selectedAnswer);
                      window.scrollTo(0, 0);
                    }}
                    className={`w-8 h-8 md:w-10 md:h-10 rounded-lg font-semibold text-xs md:text-sm transition-all flex-shrink-0 ${
                      isCurrent
                        ? 'bg-blue-600 text-white shadow-lg'
                        : isAnswered
                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                        : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                    }`}
                    title={`Question ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

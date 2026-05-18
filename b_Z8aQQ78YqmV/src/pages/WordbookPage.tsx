import React, { useState, useEffect } from 'react';
import { 
  Star, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  BookOpen, 
  Check, 
  AlertCircle 
} from 'lucide-react';

// 1️⃣ 경로 수정
// 프로젝트 경로에 맞춰 @/components/ui/ 또는 ../../components/ui/
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Progress } from '../../components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../../components/ui/accordion';
import { Skeleton } from '../../components/ui/skeleton';
import { Button } from '../../components/ui/button';
import { useToast } from '../../hooks/use-toast';
import { 
  wordService, 
  MainWordbookItem, 
  MainWordbookResponse, 
  WordStatisticsResponse, 
  WordDetailResponse 
} from '../services/wordService'; // ../services 또는 @/services

export default function WordbookPage() {
  const { toast } = useToast();

  const [stats, setStats] = useState<WordStatisticsResponse | null>(null);
  const [wordbook, setWordbook] = useState<MainWordbookResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [statsLoading, setStatsLoading] = useState<boolean>(false);

  const [page, setPage] = useState<number>(1);
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sort, setSort] = useState<string>('latest');

  const [wordDetails, setWordDetails] = useState<{ [key: number]: WordDetailResponse }>({});
  const [detailsLoading, setDetailsLoading] = useState<{ [key: number]: boolean }>({});

  const PAGE_SIZE = 20;

  const loadStatistics = async () => {
    try {
      setStatsLoading(true);
      const data = await wordService.fetchWordStatistics();
      setStats(data);
    } catch (error) {
      console.error(error);
    } finally {
      setStatsLoading(false);
    }
  };

  const loadWordbookList = async () => {
    try {
      setLoading(true);
      const data = await wordService.fetchMainWordbookList({
        page,
        size: PAGE_SIZE,
        dateFilter: dateFilter === 'all' ? undefined : dateFilter,
        statusFilter: statusFilter === 'all' ? undefined : statusFilter,
        sort,
      });
      setWordbook(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWordbookList();
  }, [page, dateFilter, statusFilter, sort]);

  useEffect(() => {
    loadStatistics();
  }, []);

  const handleToggleStatus = async (wordId: number, type: 'favorite' | 'memorized') => {
    if (!wordbook) return;

    const currentItems = [...wordbook.content];
    const targetIndex = currentItems.findIndex(item => item.wordId === wordId);
    if (targetIndex === -1) return;

    const targetItem = currentItems[targetIndex];
    const previousItem = { ...targetItem };

    if (type === 'favorite') {
      targetItem.isFavorite = !targetItem.isFavorite;
    } else {
      targetItem.isMemorized = !targetItem.isMemorized;
    }
    setWordbook({ ...wordbook, content: currentItems });

    try {
      await wordService.toggleWordStatus(wordId, {
        isFavorite: targetItem.isFavorite,
        isMemorized: targetItem.isMemorized,
      });
      loadStatistics();
    } catch (error) {
      currentItems[targetIndex] = previousItem;
      setWordbook({ ...wordbook, content: currentItems });
      toast({
        variant: "destructive",
        title: "업데이트 실패",
        description: "상태 변경 도중 에러가 발생했습니다.",
      });
    }
  };

  const handleAccordionChange = async (value: string) => {
    if (!value) return;
    const wordId = parseInt(value, 10);

    if (wordDetails[wordId] || detailsLoading[wordId]) return;

    try {
      setDetailsLoading(prev => ({ ...prev, [wordId]: true }));
      const detail = await wordService.fetchWordDetail(wordId);
      setWordDetails(prev => ({ ...prev, [wordId]: detail }));
    } catch (error) {
      console.error(error);
    } finally {
      setDetailsLoading(prev => ({ ...prev, [wordId]: false }));
    }
  };

  const memorizedPercent = stats?.total_words 
    ? Math.round((stats.memorized_words / stats.total_words) * 100) 
    : 0;

  return (
    <div className="container max-w-5xl mx-auto p-6 space-y-8 select-none">
      
      <Card className="bg-gradient-to-r from-slate-50 to-muted/30 dark:from-slate-900">
        <CardHeader className="pb-2">
          <CardTitle className="text-xl font-bold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              나의 단어장 진척도
            </div>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-background rounded-xl border shadow-sm">
              <p className="text-sm text-muted-foreground font-medium">전체 단어</p>
              <p className="text-2xl font-bold mt-1">
                {statsLoading ? "..." : stats?.total_words}
              </p>
            </div>
            <div className="p-3 bg-background rounded-xl border shadow-sm border-emerald-100 dark:border-emerald-950">
              <p className="text-sm text-muted-foreground font-medium">외운 단어</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                {statsLoading ? "..." : stats?.memorized_words}
              </p>
            </div>
            <div className="p-3 bg-background rounded-xl border shadow-sm border-orange-100 dark:border-orange-950">
              <p className="text-sm text-muted-foreground font-medium">남은 단어</p>
              <p className="text-2xl font-bold text-orange-500 mt-1">
                {statsLoading ? "..." : stats?.remaining_words}
              </p>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-muted-foreground px-1">
              <span>암기 완료율</span>
              <span>{memorizedPercent}%</span>
            </div>
            <Progress value={memorizedPercent} className="h-2" />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3 items-end sm:items-center justify-between bg-muted/40 p-4 rounded-xl border">
        <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-muted-foreground px-0.5">학습 기간</span>
            <Select value={dateFilter} onValueChange={(val: string) => { setDateFilter(val); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-[130px] bg-background">
                <SelectValue placeholder="기간 전체" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 기간</SelectItem>
                <SelectItem value="today">오늘 배운 단어</SelectItem>
                <SelectItem value="week">최근 일주일</SelectItem>
                <SelectItem value="month">최근 한 달</SelectItem>
                <SelectItem value="year">최근 1년</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-muted-foreground px-0.5">암기 상태</span>
            <Select value={statusFilter} onValueChange={(val: string) => { setStatusFilter(val); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-[150px] bg-background">
                <SelectValue placeholder="모두 보기" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 단어 보기</SelectItem>
                <SelectItem value="favorites">즐겨찾기한 단어만</SelectItem>
                <SelectItem value="memorized">공부한 단어만</SelectItem>
                <SelectItem value="unmemorized">공부하지 않은 단어만</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 w-full sm:w-auto">
          <span className="text-xs font-bold text-muted-foreground px-0.5">정렬 기준</span>
          <Select value={sort} onValueChange={(val: string) => { setSort(val); setPage(1); }}>
            <SelectTrigger className="w-full sm:w-[130px] bg-background">
              <SelectValue placeholder="최신순" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="latest">최신 등록순</SelectItem>
              <SelectItem value="alphabet">알파벳 순 (A-Z)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {!wordbook || wordbook.content.length === 0 ? (
        <div className="text-center py-16 border rounded-2xl bg-muted/10 border-dashed">
          <AlertCircle className="h-10 w-10 mx-auto text-muted-foreground/60 mb-3" />
          <p className="text-muted-foreground font-medium">조건에 맞는 단어가 없습니다.</p>
        </div>
      ) : (
        <Accordion type="single" collapsible className="space-y-3 w-full" onValueChange={handleAccordionChange}>
          {wordbook.content.map((item: MainWordbookItem) => (
            <AccordionItem 
              key={item.wordId} 
              value={item.wordId.toString()}
              className="border rounded-xl px-4 bg-background shadow-sm hover:border-muted-foreground/30 transition-all data-[state=open]:border-primary/40 data-[state=open]:ring-1 data-[state=open]:ring-primary/20"
            >
              <div className="flex items-center justify-between w-full py-1">
                <AccordionTrigger className="hover:no-underline flex-1 text-left py-3 pr-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-6">
                    <span className={`text-lg font-bold tracking-tight transition-all ${
                      item.isMemorized ? 'line-through text-muted-foreground/50 font-normal' : 'text-foreground'
                    }`}>
                      {item.word}
                    </span>
                    <span className={`text-sm transition-all ${
                      item.isMemorized ? 'text-muted-foreground/40 line-through' : 'text-muted-foreground'
                    }`}>
                      {item.meaning}
                    </span>
                  </div>
                </AccordionTrigger>

                <div className="flex items-center gap-1.5 z-10">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleToggleStatus(item.wordId, 'favorite'); }}
                    className="h-9 w-9 rounded-full text-muted-foreground hover:text-yellow-500 hover:bg-yellow-500/10"
                  >
                    <Star className={`h-[19px] w-[19px] transition-transform active:scale-90 ${
                      item.isFavorite ? 'fill-yellow-400 text-yellow-400' : ''
                    }`} />
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleToggleStatus(item.wordId, 'memorized'); }}
                    className={`h-9 w-9 rounded-full transition-all active:scale-90 ${
                      item.isMemorized 
                        ? 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20' 
                        : 'text-muted-foreground hover:text-emerald-600 hover:bg-emerald-500/10'
                    }`}
                  >
                    <CheckCircle2 className="h-[19px] w-[19px]" />
                  </Button>
                </div>
              </div>

              <AccordionContent className="pt-1 pb-4 border-t border-muted/60 text-sm text-foreground/90 space-y-3">
                {detailsLoading[item.wordId] ? (
                  <div className="space-y-2.5 pt-2">
                    <Skeleton className="h-4 w-[85%]" />
                    <Skeleton className="h-4 w-[50%]" />
                  </div>
                ) : wordDetails[item.wordId] ? (
                  <div className="space-y-3 pt-2 bg-slate-50/50 dark:bg-slate-900/40 p-3 rounded-lg border border-muted/50">
                    {wordDetails[item.wordId].exampleSentence && (
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-primary tracking-wide block uppercase">Example</span>
                        <p className="text-slate-700 dark:text-slate-300 font-medium italic">
                          {wordDetails[item.wordId].exampleSentence}
                        </p>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {wordDetails[item.wordId].synonyms && (
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-emerald-600 tracking-wide block uppercase">Synonyms (유의어)</span>
                          <p className="text-muted-foreground font-medium">
                            {wordDetails[item.wordId].synonyms}
                          </p>
                        </div>
                      )}
                      {wordDetails[item.wordId].antonyms && (
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-rose-500 tracking-wide block uppercase">Antonyms (반의어)</span>
                          <p className="text-muted-foreground font-medium">
                            {wordDetails[item.wordId].antonyms}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground text-center pt-2">상세 데이터를 가져오지 못했습니다.</p>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}

      {wordbook && wordbook.totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5 pt-4">
          <Button
            variant="outline"
            size="icon"
            disabled={page === 1 || loading}
            onClick={() => setPage(prev => Math.max(prev - 1, 1))}
            className="h-9 w-9 bg-background"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          <div className="flex items-center text-sm font-semibold px-4 text-muted-foreground">
            <span className="text-foreground font-bold">{wordbook.currentPage}</span>
            <span className="mx-1">/</span>
            <span>{wordbook.totalPages}</span>
          </div>

          <Button
            variant="outline"
            size="icon"
            disabled={page === wordbook.totalPages || loading}
            onClick={() => setPage(prev => Math.min(prev + 1, wordbook.totalPages))}
            className="h-9 w-9 bg-background"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

    </div>
  );
}
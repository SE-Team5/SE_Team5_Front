// Word Service - Complete Unified Implementation
const DEFAULT_USER_ID = 1;

export interface Word {
  userId?: number;
  id: string
  english: string
  korean: string
  example?: string
  isFavorite?: boolean
  isMemorized?: boolean
  dateAdded?: string
}

const mockWords: Word[] = [
  { id: '1', english: 'apple', korean: '사과', example: 'I eat an apple every day.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-17' },
  { id: '2', english: 'book', korean: '책', example: 'She is reading a book.', isFavorite: true, isMemorized: false, dateAdded: '2026-05-16' },
  { id: '3', english: 'computer', korean: '컴퓨터', example: 'The computer is very fast.', isFavorite: false, isMemorized: true, dateAdded: '2026-05-15' },
  { id: '4', english: 'dog', korean: '개', example: 'The dog is barking.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-14' },
  { id: '5', english: 'elephant', korean: '코끼리', example: 'Elephants are very large.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-13' },
  { id: '6', english: 'flower', korean: '꽃', example: 'This flower smells nice.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-12' },
  { id: '7', english: 'guitar', korean: '기타', example: 'He plays the guitar well.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-11' },
  { id: '8', english: 'house', korean: '집', example: 'My house has a red roof.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-10' },
  { id: '9', english: 'island', korean: '섬', example: 'They live on a small island.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-09' },
  { id: '10', english: 'jacket', korean: '재킷', example: 'Bring a jacket, it is cold.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-08' },
  { id: '11', english: 'kitchen', korean: '부엌', example: 'Mom is cooking in the kitchen.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-07' },
  { id: '12', english: 'library', korean: '도서관', example: 'I study in the library.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-06' },
  { id: '13', english: 'mountain', korean: '산', example: 'We climbed the mountain.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-05' },
  { id: '14', english: 'notebook', korean: '공책', example: 'Write it down in your notebook.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-04' },
  { id: '15', english: 'ocean', korean: '바다', example: 'The ocean is deep and blue.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-03' },
  { id: '16', english: 'pencil', korean: '연필', example: 'Can I borrow your pencil?', isFavorite: false, isMemorized: false, dateAdded: '2026-05-02' },
  { id: '17', english: 'question', korean: '질문', example: 'I have a question for you.', isFavorite: false, isMemorized: false, dateAdded: '2026-05-01' },
  { id: '18', english: 'restaurant', korean: '식당', example: 'This restaurant is famous.', isFavorite: false, isMemorized: false, dateAdded: '2026-04-30' },
  { id: '19', english: 'student', korean: '학생', example: 'She is a university student.', isFavorite: false, isMemorized: false, dateAdded: '2026-04-29' },
  { id: '20', english: 'teacher', korean: '선생님', example: 'The teacher explains clearly.', isFavorite: false, isMemorized: false, dateAdded: '2026-04-28' },
  { id: '21', english: 'umbrella', korean: '우산', example: 'Take an umbrella with you.', isFavorite: false, isMemorized: false, dateAdded: '2026-04-27' },
  { id: '22', english: 'vacation', korean: '휴가', example: 'We are planning a summer vacation.', isFavorite: false, isMemorized: false, dateAdded: '2026-04-26' },
  { id: '23', english: 'window', korean: '창문', example: 'Open the window, please.', isFavorite: false, isMemorized: false, dateAdded: '2026-04-25' },
  { id: '24', english: 'yesterday', korean: '어제', example: 'I met him yesterday.', isFavorite: false, isMemorized: false, dateAdded: '2026-04-24' },
  { id: '25', english: 'zero', korean: '영', example: 'The temperature is below zero.', isFavorite: false, isMemorized: false, dateAdded: '2026-04-23' },
  { id: '26', english: 'beautiful', korean: '아름다운', example: 'What a beautiful sunset.', isFavorite: false, isMemorized: false, dateAdded: '2026-04-22' },
  { id: '27', english: 'careful', korean: '조심하는', example: 'Be careful with the glass.', isFavorite: false, isMemorized: false, dateAdded: '2026-04-21' },
  { id: '28', english: 'difficult', korean: '어려운', example: 'The exam was quite difficult.', isFavorite: false, isMemorized: false, dateAdded: '2026-04-20' },
  { id: '29', english: 'exciting', korean: '신나는', example: 'The soccer game was exciting.', isFavorite: false, isMemorized: false, dateAdded: '2026-04-19' },
  { id: '30', english: 'friendly', korean: '친절한', example: 'The locals are very friendly.', isFavorite: false, isMemorized: false, dateAdded: '2026-04-18' }
]

let words = [...mockWords]

// 명확히 스코프 최상단에 배치하여 하위 모든 함수가 공유하도록 세팅 완료.
const getApiBaseUrl = () => {
  if (typeof window !== 'undefined' && window.location.port === '5173') {
    return 'http://127.0.0.1:5000/api/v1/words'
  }
  return '/api/v1/words'
}

const API_BASE_URL = getApiBaseUrl()

export const wordService = {
  // 🔽 관리자 탭 전용 함수 (원본 배열 조작)
  async getWords(): Promise<Word[]> { return [...words] },
  async getWordsPaginated(page: number, limit: number = 10): Promise<{ words: Word[]; total: number }> {
    const start = (page - 1) * limit
    return { words: words.slice(start, start + limit), total: words.length }
  },
  async addWord(word: Omit<Word, 'id'>): Promise<Word> {
    const newWord = { 
      id: (words.length + 1).toString(), 
      ...word, 
      isFavorite: false, 
      isMemorized: false, 
      dateAdded: new Date().toISOString().split('T')[0] 
    }
    words.unshift(newWord)
    return newWord
  },
  async updateWord(id: string, updates: Partial<Omit<Word, 'id'>>): Promise<Word | null> {
    const index = words.findIndex(w => w.id === id); if (index === -1) return null
    words[index] = { ...words[index], ...updates }; return words[index]
  },
  async deleteWord(id: string): Promise<boolean> {
    const index = words.findIndex(w => w.id === id); if (index === -1) return false
    words.splice(index, 1); return true
  },
  async getRandomWords(count: number): Promise<Word[]> { return [...words].slice(0, count) },

  // 🔽 CSV 업로드 및 로컬 런타임 주입 병합 로직
  async uploadCSV(file: File): Promise<{ success: boolean; count: number }> {
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await fetch(`${API_BASE_URL}/upload-csv`, {
        method: 'POST',
        body: formData
      })
      if (!response.ok) throw new Error()
      return await response.json()
    } catch (e) {
      console.warn("백엔드 비연결 상태 - CSV 파일을 로컬 데이터 풀(words)에 강제 주입합니다.")
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        
        reader.onload = (event) => {
          try {
            const text = event.target?.result as string
            if (!text) {
              resolve({ success: false, count: 0 })
              return
            }
            
            const lines = text.split(/\r?\n/)
            let addedCount = 0
            
            for (let i = 0; i < lines.length; i++) {
              const line = lines[i].trim()
              if (!line) continue
              
              const parts = line.split(',')
              if (parts.length >= 2) {
                const english = parts[0].trim()
                const korean = parts[1].trim()
                const example = parts[2] ? parts[2].trim() : '등록된 예문이 없습니다.'
                
                if (english.toLowerCase() === 'english' || english === '단어' || english === 'word') {
                  continue
                }
                
                words.unshift({
                  id: (words.length + 1).toString(),
                  english,
                  korean,
                  example,
                  isFavorite: false,
                  isMemorized: false,
                  dateAdded: new Date().toISOString().split('T')[0]
                })
                addedCount++
              }
            }
            resolve({ success: true, count: addedCount })
          } catch (err) {
            reject(err)
          }
        }
        
        reader.onerror = () => reject(new Error("CSV를 읽지 못했습니다."))
        reader.readAsText(file, 'UTF-8')
      })
    }
  },

  // 🔽 메인 단어장 조회 기능 (관리자 데이터 'words'와 100% 미러링)
async fetchMainWordbookList(params: MainWordbookQueryParams): Promise<MainWordbookResponse> {
    try {
      const queryParams = new URLSearchParams()
      
      // 🔥 URL 파라미터에 userId 추가 (기본값 1)
      const userId = params.userId || DEFAULT_USER_ID;
      queryParams.append('userId', userId.toString())

      if (params.page !== undefined) queryParams.append('page', params.page.toString())
      if (params.size !== undefined) queryParams.append('size', params.size.toString())
      if (params.dateFilter) queryParams.append('dateFilter', params.dateFilter)
      if (params.statusFilter) queryParams.append('statusFilter', params.statusFilter)
      if (params.sort) queryParams.append('sort', params.sort)

      const response = await fetch(`${API_BASE_URL}/main-list?${queryParams.toString()}`)
      if (!response.ok) throw new Error()
      return await response.json()
    } catch (e) {
      let mappedItems: MainWordbookItem[] = words.map((w, index) => ({
        wordId: parseInt(w.id, 10) || (index + 1),
        word: w.english,
        meaning: w.korean,
        isFavorite: w.isFavorite ?? false,
        isMemorized: w.isMemorized ?? false
      }))

      if (params.statusFilter === 'favorites') mappedItems = mappedItems.filter(w => w.isFavorite)
      if (params.statusFilter === 'memorized') mappedItems = mappedItems.filter(w => w.isMemorized)
      if (params.statusFilter === 'unmemorized') mappedItems = mappedItems.filter(w => !w.isMemorized)

      if (params.sort === 'alphabet') {
        mappedItems.sort((a, b) => a.word.localeCompare(b.word))
      }

      const size = params.size || 20
      const page = params.page || 1
      const start = (page - 1) * size

      return {
        totalElements: mappedItems.length,
        totalPages: Math.ceil(mappedItems.length / size),
        currentPage: page,
        size: size,
        content: mappedItems.slice(start, start + size)
      }
    }
  },

  async fetchWordDetail(wordId: number): Promise<WordDetailResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/detail/${wordId}`)
      if (!response.ok) throw new Error()
      return await response.json()
    } catch (e) {
      const target = words.find(w => w.id === wordId.toString())
      return {
        wordId,
        word: target?.english || 'Unknown',
        meaning: target?.korean || '알 수 없음',
        exampleSentence: target?.example || '등록된 예문이 없습니다.',
        synonyms: 'N/A',
        antonyms: 'N/A'
      }
    }
  },

  async fetchWordStatistics(): Promise<WordStatisticsResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/statistics?userId=${DEFAULT_USER_ID}`);
      if (!response.ok) throw new Error()
      return await response.json()
    } catch (e) {
      const total = words.length
      const memorized = words.filter(w => w.isMemorized).length
      return {
        total_words: total,
        memorized_words: memorized,
        remaining_words: total - memorized
      }
    }
  },


  async toggleWordStatus(wordId: number, data: ToggleWordStatusRequest): Promise<ToggleWordStatusResponse> {
    try {
      // 임시로 userId가 없을 경우 1을 기본값으로 사용 (실제 로그인 환경에서는 동적 할당 필요)
      const userId = data.userId || DEFAULT_USER_ID;
      const response = await fetch(`${API_BASE_URL}/toggle/${wordId}?userId=${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error(`상태 업데이트 실패 (HTTP ${response.status})`);
      }
      
      return await response.json();
    } catch (e) {
      // 기존에 있던 로컬 Mock 배열 억지 수정(words[index] = ...) 로직을 완전히 삭제했습니다.
      // 서버 통신 실패 시 에러를 던져 UI가 잘못 업데이트되는 것을 방지합니다.
      console.error("단어 상태 업데이트 중 오류 발생:", e);
      throw e; 
    }
  }
}

export interface MainWordbookQueryParams { userId?: number; page?: number; size?: number; dateFilter?: string; statusFilter?: string; sort?: string; }
export interface ToggleWordStatusRequest { userId?: number; isFavorite?: boolean; isMemorized?: boolean; }
export interface MainWordbookItem { wordId: number; word: string; meaning: string; isFavorite: boolean; isMemorized: boolean; }
export interface MainWordbookResponse { totalElements: number; totalPages: number; currentPage: number; size: number; content: MainWordbookItem[]; }
export interface WordDetailResponse { wordId: number; word: string; meaning: string; exampleSentence?: string; synonyms?: string; antonyms?: string; }
export interface WordStatisticsResponse { total_words: number; memorized_words: number; remaining_words: number; }
export interface ToggleWordStatusResponse { wordId: number; isFavorite: boolean; isMemorized: boolean; }
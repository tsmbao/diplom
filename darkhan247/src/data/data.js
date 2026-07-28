export const CATEGORIES = [
  { id: 'road',  icon: '🚦', name: 'Зам хөдөлгөөн' },
  { id: 'clean', icon: '🧹', name: 'Цэвэрлэгээ тохижилт' },
  { id: 'infra', icon: '🔧', name: 'Дэд бүтэц' },
  { id: 'park',  icon: '🌳', name: 'Цэцэрлэгт хүрээлэн' },
  { id: 'light', icon: '💡', name: 'Гэрэлтүүлэг' },
  { id: 'other', icon: '📌', name: 'Бусад' },
]

export const DISTRICTS = [
  'Дархан сум',
  'Шарын гол сум',
  'Хонгор сум',
  'Орхон сум',
]

export const STEP_LABELS = [
  'Хүлээн авсан',
  'Шалгаж байна',
  'Ажил хийгдэж байна',
  'Шийдвэрлэгдсэн',
]

export const STATUS_MAP = {
  pending:    { label: 'Хүлээгдэж буй' },
  inprogress: { label: 'Хянагдаж байгаа' },
  done:       { label: 'Шийдвэрлэгдсэн' },
  rejected:   { label: 'Татгалзсан' },
}

export const PRIORITY_MAP = {
  low:  { label: 'Бага',  color: 'var(--green)' },
  mid:  { label: 'Дунд',  color: 'var(--amber)' },
  high: { label: 'Өндөр', color: 'var(--red)' },
}

export const INITIAL_COMPLAINTS = [
  { id: 'ДХ-2024-0001', title: '3-р хорооллын зам эвдэрсэн',                  cat: 'road',  location: 'Дархан дүүрэг, 3-р хороо',  date: '2024-12-01', status: 'done',       priority: 'high', steps: [1,1,1,1] },
  { id: 'ДХ-2024-0002', title: 'Гудамжны гэрэл ажиллахгүй болсон',            cat: 'light', location: 'Ард Аймаг гудамж',           date: '2024-12-05', status: 'inprogress', priority: 'mid',  steps: [1,1,1,0] },
  { id: 'ДХ-2024-0003', title: 'Цэцэрлэгт хог хаягдал',                       cat: 'clean', location: 'Дунд цэцэрлэгт хүрээлэн',    date: '2024-12-08', status: 'inprogress', priority: 'low',  steps: [1,1,0,0] },
  { id: 'ДХ-2024-0004', title: 'Ус дамжуулах хоолой гоожиж байна',            cat: 'infra', location: 'Шарын гол дүүрэг',           date: '2024-12-10', status: 'pending',    priority: 'high', steps: [1,0,0,0] },
  { id: 'ДХ-2024-0005', title: 'Явган хүний зам нурсан',                       cat: 'road',  location: 'Хонгор дүүрэг',              date: '2024-12-12', status: 'done',       priority: 'mid',  steps: [1,1,1,1] },
  { id: 'ДХ-2024-0006', title: 'Тоглоомын талбайн тоног төхөөрөмж эвдэрсэн', cat: 'park',  location: '5-р хороо',                  date: '2024-12-15', status: 'pending',    priority: 'mid',  steps: [1,0,0,0] },
  { id: 'ДХ-2024-0007', title: 'Замын тэмдэг унасан',                          cat: 'road',  location: 'Орхон дүүрэг',               date: '2024-12-18', status: 'inprogress', priority: 'low',  steps: [1,1,0,0] },
]

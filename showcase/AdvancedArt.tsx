import { ArrowLeftRight, Check, ChevronDown, ChevronLeft, ChevronRight, Star } from "lucide-react";

function PathPreview() {
  return <div className="mini-path">
    {[["设计", "研发", "运营"], ["基础样式", "交互组件", "图标"], ["色彩", "排版", "间距"]].map((list, column) =>
      <div key={column}>{list.map((item, row) =>
        <span key={item} data-selected={row === 0}>{item}
          {column < 2 ? <ChevronRight size={10} /> : row === 0 && <Check size={11} />}
        </span>)}</div>)}
  </div>;
}

function CalendarPreview() {
  return <div className="mini-calendar">
    <div>
      <header><ChevronLeft size={12} /><b>2026 年 12 月</b><ChevronRight size={12} /></header>
      <div>{Array.from({ length: 21 }, (_, n) => <i key={n} data-selected={n === 9}>{n + 7}</i>)}</div>
    </div>
    <div><span>08 : 15</span><b>09 : 30</b><span>10 : 45</span></div>
  </div>;
}

function TransferPreview() {
  return <div className="mini-transfer">{[["项目类型", "项目阶段", "所属部门"], ["项目名称", "负责人", "当前状态"]].map((list, i) =>
    <div key={i}>{list.map((item, j) =>
      <span key={item}><i>{i === 0 && j !== 1 && <Check size={10} strokeWidth={3} />}</i>{item}</span>)}
    </div>)}
    <b><ArrowLeftRight size={15} /></b>
  </div>;
}

function CarouselPreview() {
  return <div className="mini-carousel">
    <div><span /><span /><span /></div>
    <div><i /><i /><i /></div>
  </div>;
}

function CollapsePreview() {
  return <div className="mini-fold">
    {["成员权限", "链接设置", "版本记录"].map((name, i) =>
      <div key={name}><span>{name}{i === 0 ? <ChevronDown size={13}/> : <ChevronRight size={13}/>}</span>
        {i === 0 && <div><i/><i/></div>}
      </div>)}
  </div>;
}

export const advancedArt = {
  cascader: <PathPreview />,
  datetime: <CalendarPreview />,
  transfer: <TransferPreview />,
  rate: <div className="mini-rate"><div>{[1, 2, 3, 4, 5].map(n =>
    <Star key={n} size={27} strokeWidth={1.6} fill={n < 5 ? "currentColor" : "none"} />)}</div>
    <strong>4.0</strong><span>满意</span>
  </div>,
  carousel: <CarouselPreview />,
  collapse: <CollapsePreview />,
};

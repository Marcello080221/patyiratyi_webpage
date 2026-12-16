import { seasons } from './sceneAssets'
import './TownEffects.css'

// Trace individual currents between the painted rocks, from the bridge downstream.
const channels = {
  winter: [
    'M791 527 Q695 575 703 593 T785 651 Q774 668 651 678 T846 739 Q934 754 850 770 T568 804 Q619 814 730 816 T915 858 Q1090 874 1260 942',
    'M786 536 Q722 571 716 592 T824 651 Q736 680 665 686 T782 719 Q910 749 784 761 T611 780 Q644 799 738 800',
    'M591 719 Q623 720 630 747 T746 748 M845 785 Q881 785 866 817 T1064 866',
  ],
  spring: [
    'M790 538 Q751 569 696 594 T749 652 Q987 697 1092 728 Q1082 757 841 799 T875 856 Q1012 865 1194 941',
    'M795 546 Q679 608 717 624 T869 668 Q1040 701 1139 731 Q1068 747 929 768 T674 828 Q747 836 864 850 T1140 941',
    'M823 709 Q856 742 905 742 T1023 730 M867 799 Q830 825 792 826 T969 849',
  ],
  summer: [
    'M794 519 Q747 556 691 578 T746 642 Q850 670 1042 707 T779 779 Q573 799 804 850 T1127 942',
    'M793 529 Q702 576 718 599 T833 650 Q1039 690 1119 719 Q982 768 768 769 T582 805 M773 875 Q931 863 1238 940',
    'M754 666 Q787 692 809 686 M616 792 Q637 797 648 824 T848 843',
  ],
  autumn: [
    'M789 515 Q747 554 695 577 T754 635 Q864 666 1030 730 Q1101 757 882 794 T874 858 Q993 872 1190 942',
    'M797 525 Q682 583 729 609 T926 684 Q1131 746 1122 756 Q1078 781 837 809 T874 867 Q1092 895 1250 942',
    'M861 725 Q900 763 965 743 M995 790 Q941 819 911 819 T1035 841',
  ],
}

export function TownEffects({season}:{season:number}) {
  const name=seasons[season]
  return <g aria-hidden="true" pointerEvents="none">
    <defs>
      <radialGradient id="lantern">
        <stop stopColor="#ffffed"/><stop offset=".14" stopColor="#fffbb3"/>
        <stop offset=".36" stopColor="#ffba38" stopOpacity=".84"/>
        <stop offset="1" stopColor="#ff7100" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id="vapour" cx=".43" cy=".35" r=".63">
        <stop stopColor="#fffaf0"/><stop offset=".56" stopColor="#ece4dd" stopOpacity=".8"/>
        <stop offset="1" stopColor="#928585" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <g className="river-current">
      {channels[name].map((d,i)=><g key={d}>
        {Array.from({length:7},(_,j)=><path key={j} d={d}
          transform={'translate('+((j-3)*2)+' '+((j-3)*2.6)+')'}
          strokeWidth={j%3===0?1.8:1} opacity={.22+(j%4)*.1}
          style={{animationDuration:(2.1+(j*3+i)%7*.29)+'s',animationDelay:-j*1.41+'s'}}/>)}
      </g>)}
    </g>
    <g transform={'translate(1352 '+[300,309,294,291][season]+')'} className="forge-smoke">
      {Array.from({length:14},(_,i)=><circle key={i} r={13+i%4} fill="url(#vapour)"
        style={{animationDelay:-i*.4+'s'}}/>)}
    </g>
  </g>
}

export function Weather({season}:{season:number}) {
  const count=[110,46,36,54][season]
  return <div className="weather" aria-hidden="true" key={season}>
    {Array.from({length:count},(_,i)=><i key={i} style={{
      left:(i*61.803%104-3)+'%', top:season===2?(38+i*31%58)+'%':undefined,
      animationDelay:-(i*2.731)+'s',animationDuration:(5+(i*1.47)%7)+'s',
      scale:.55+(i*1.37)%1,
    }}/>)}
  </div>
}

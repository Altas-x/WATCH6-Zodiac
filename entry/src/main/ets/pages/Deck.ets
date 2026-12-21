export interface Charm {
  name: string;
  dim: Resource;
  lit: Resource;
}

export function deck(): Charm[] {
  const stones: Charm[] = [
    { name: '鼠符石', dim: $r('app.media.stone_00_off'), lit: $r('app.media.stone_00_on') },
    { name: '牛符石', dim: $r('app.media.stone_01_off'), lit: $r('app.media.stone_01_on') },
    { name: '虎符石', dim: $r('app.media.stone_02_off'), lit: $r('app.media.stone_02_on') },
    { name: '兔符石', dim: $r('app.media.stone_03_off'), lit: $r('app.media.stone_03_on') },
    { name: '龙符石', dim: $r('app.media.stone_04_off'), lit: $r('app.media.stone_04_on') },
    { name: '蛇符石', dim: $r('app.media.stone_05_off'), lit: $r('app.media.stone_05_on') },
    { name: '马符石', dim: $r('app.media.stone_06_off'), lit: $r('app.media.stone_06_on') },
    { name: '羊符石', dim: $r('app.media.stone_07_off'), lit: $r('app.media.stone_07_on') },
    { name: '猴符石', dim: $r('app.media.stone_08_off'), lit: $r('app.media.stone_08_on') },
    { name: '鸡符石', dim: $r('app.media.stone_09_off'), lit: $r('app.media.stone_09_on') },
    { name: '狗符石', dim: $r('app.media.stone_10_off'), lit: $r('app.media.stone_10_on') },
    { name: '猪符石', dim: $r('app.media.stone_11_off'), lit: $r('app.media.stone_11_on') },
    { name: '十二生肖合璧', dim: $r('app.media.stone_12_off'), lit: $r('app.media.stone_12_on') },
  ];
  return stones;
}

import {describe,it,expect} from 'vitest';import {wordErrorRate,selectedVoiceLanguage} from './voice-quality';
describe('Luganda voice contract',()=>{
 it('explicitly selects lug for Luganda speech, not automatic detection',()=>expect(selectedVoiceLanguage('lg')).toBe('lug'));
 it('keeps English mode separate',()=>expect(selectedVoiceLanguage('en')).toBe('eng'));
 it('measures transcription independently',()=>{expect(wordErrorRate('Njagala okulima kasooli','Njagala okulima kasooli')).toBe(0);expect(wordErrorRate('Njagala okulima kasooli','Njagala okulima')).toBeCloseTo(1/3);});
});
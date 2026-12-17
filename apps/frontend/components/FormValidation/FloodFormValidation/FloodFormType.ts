import { floodSpecificKeys } from '@wfp-dmp/interfaces';
import { Dayjs } from 'dayjs';

export type FloodFormType = {
  region: {
    province: string[];
    district: string[];
    commune: string[];
    village: string[];
  };
  interviewer: string;
  disTyp: string;
  phone: string;
  reportDate: Dayjs | null;
  incidentDate: Dayjs | null;
  specific: Record<keyof typeof floodSpecificKeys, string | undefined>;
};

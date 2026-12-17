import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {getFilesFromS3Folder, handleDownload} from './thunk';

export enum S3Folder {
    All = 'All Outbreaks',
    AvianInfluenza = 'Avian Influenza',
    COVID19 = 'COVID-19',
    Ebola = 'Ebola',
    EbolaBVD = 'Ebola BVD',
    Hantavirus = 'Hantavirus',
    Marburg = 'Marburg',
    Mpox2022 = 'Mpox 2022',
    Mpox2024 ='Mpox 2024'
}

// Hardcoded time span covered by each dataset, in "Month year - Month year" format.
export const S3FileTimespans: Record<string, string> = {
    // TODO: fill in the real time spans, e.g. 'July 2023 - June 2024'
    'GHL2024_avianinfluenza.csv': 'February 2024 - July 2025',
    'GHL2019_covid19.tar': 'January 2020 - December 2023',
    'GHL2022_ebola.csv': 'August 2022 - November 2022',
    'GHL2026_ebolabvd.csv': 'May 2026 - November 2026',
    'GHL2026_hantavirus.csv': 'April 2026 - July 2026',
    'GHL2023_marburg.csv': 'January 2023 - April 2023',
    'GHL2022_mpox.csv': 'April 2022 - September 2022',
    'GHL2024_mpox.csv': 'January 2024 - December 2024',
}

export type S3File = {
    filename: string;
    name: string;
    size: string;
    timespan: string;
}

interface DataDownloadsState {
    isLoading: boolean;
    s3Folder: S3Folder;
    s3Files: S3File[];
    error: string | undefined;
}

const initialState: DataDownloadsState = {
    isLoading: false,
    s3Folder: S3Folder.All,
    s3Files: [],
    error: undefined,
};

const dataDownloadsSlice = createSlice({
    name: 'dataDownloads',
    initialState,
    reducers: {
        setS3Folder: (state, action: PayloadAction<S3Folder>) => {
            state.s3Folder = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder.addCase(getFilesFromS3Folder.pending, (state) => {
            state.error = undefined;
            state.isLoading = true;
        });
        builder.addCase(getFilesFromS3Folder.fulfilled, (state, action) => {
            state.isLoading = false;
            state.s3Files = action.payload;
        });
        builder.addCase(getFilesFromS3Folder.rejected, (state, action) => {
            state.error = action.payload;
            state.isLoading = false;
            state.s3Files = [];
        });
        builder.addCase(handleDownload.pending, (state) => {
            state.error = undefined;
            state.isLoading = true;
        });
        builder.addCase(handleDownload.fulfilled, (state) => {
            state.isLoading = false;
        });
        builder.addCase(handleDownload.rejected, (state, action) => {
            state.error = action.payload;
            state.isLoading = false;
        });
    },
});

export const { setS3Folder } =
    dataDownloadsSlice.actions;

export default dataDownloadsSlice.reducer;

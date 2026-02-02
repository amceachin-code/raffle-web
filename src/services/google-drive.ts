/**
 * Google Drive Service
 * Handles OAuth authentication and file access for Google Drive and Google Sheets
 */

// Google API configuration from environment variables
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const GOOGLE_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;

const SCOPES = [
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/spreadsheets.readonly'
].join(' ');

// MIME types for Google files
const MIME_TYPES = {
  CSV: 'text/csv',
  GOOGLE_SHEETS: 'application/vnd.google-apps.spreadsheet',
} as const;

export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
}

// Declare global Google API types
declare global {
  interface Window {
    gapi?: {
      load: (api: string, callback: () => void) => void;
      client: {
        init: (config: { apiKey: string; discoveryDocs: string[] }) => Promise<void>;
        drive: {
          files: {
            get: (params: { fileId: string; alt?: string }) => Promise<{ body: string }>;
          };
        };
      };
    };
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: string }) => void;
          }) => {
            requestAccessToken: () => void;
          };
          revoke: (token: string, callback?: () => void) => void;
        };
      };
      picker: {
        PickerBuilder: new () => GooglePickerBuilder;
        ViewId: { DOCS: string };
        Action: { PICKED: string; CANCEL: string };
        DocsView: new () => GoogleDocsView;
      };
    };
  }
}

interface GooglePickerBuilder {
  setOAuthToken: (token: string) => GooglePickerBuilder;
  setDeveloperKey: (key: string) => GooglePickerBuilder;
  addView: (view: GoogleDocsView) => GooglePickerBuilder;
  setCallback: (callback: (data: GooglePickerResponse) => void) => GooglePickerBuilder;
  build: () => { setVisible: (visible: boolean) => void };
}

interface GoogleDocsView {
  setMimeTypes: (types: string) => GoogleDocsView;
}

interface GooglePickerResponse {
  action: string;
  docs?: Array<{
    id: string;
    name: string;
    mimeType: string;
  }>;
}

const STORAGE_KEY = 'google_drive_token';

export class GoogleDriveService {
  private accessToken: string | null = null;
  private tokenClient: { requestAccessToken: () => void } | null = null;
  private isInitialized = false;
  private initPromise: Promise<void> | null = null;

  /**
   * Check if Google API credentials are configured
   */
  static isConfigured(): boolean {
    return Boolean(GOOGLE_CLIENT_ID && GOOGLE_API_KEY);
  }

  /**
   * Initialize the Google API client
   * Must be called before any other methods
   */
  async init(): Promise<void> {
    // Return existing promise if already initializing
    if (this.initPromise) {
      return this.initPromise;
    }

    // Skip if already initialized
    if (this.isInitialized) {
      return;
    }

    this.initPromise = this._doInit();
    return this.initPromise;
  }

  private async _doInit(): Promise<void> {
    if (!GoogleDriveService.isConfigured()) {
      console.warn('Google Drive API credentials not configured');
      this.isInitialized = true;
      return;
    }

    // Check for saved token
    if (typeof window !== 'undefined') {
      const savedToken = localStorage.getItem(STORAGE_KEY);
      if (savedToken) {
        this.accessToken = savedToken;
      }
    }

    // Wait for Google API scripts to load
    await this.waitForGapi();
    await this.waitForGis();

    // Initialize GAPI client
    await new Promise<void>((resolve) => {
      window.gapi!.load('client:picker', async () => {
        await window.gapi!.client.init({
          apiKey: GOOGLE_API_KEY!,
          discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
        });
        resolve();
      });
    });

    // Initialize token client
    this.tokenClient = window.google!.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID!,
      scope: SCOPES,
      callback: (response) => {
        if (response.access_token) {
          this.accessToken = response.access_token;
          localStorage.setItem(STORAGE_KEY, response.access_token);
        }
      },
    });

    this.isInitialized = true;
  }

  private waitForGapi(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (window.gapi) {
        resolve();
        return;
      }

      let attempts = 0;
      const maxAttempts = 50; // 5 seconds
      const interval = setInterval(() => {
        attempts++;
        if (window.gapi) {
          clearInterval(interval);
          resolve();
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          reject(new Error('Google API (gapi) failed to load'));
        }
      }, 100);
    });
  }

  private waitForGis(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (window.google?.accounts?.oauth2) {
        resolve();
        return;
      }

      let attempts = 0;
      const maxAttempts = 50; // 5 seconds
      const interval = setInterval(() => {
        attempts++;
        if (window.google?.accounts?.oauth2) {
          clearInterval(interval);
          resolve();
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          reject(new Error('Google Identity Services failed to load'));
        }
      }, 100);
    });
  }

  /**
   * Connect to Google Drive via OAuth
   * Returns true if authentication succeeded
   */
  async connect(): Promise<boolean> {
    if (!GoogleDriveService.isConfigured()) {
      throw new Error('Google Drive API credentials not configured');
    }

    await this.init();

    if (!this.tokenClient) {
      throw new Error('Token client not initialized');
    }

    return new Promise((resolve) => {
      // Override callback for this connection
      this.tokenClient = window.google!.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID!,
        scope: SCOPES,
        callback: (response) => {
          if (response.access_token) {
            this.accessToken = response.access_token;
            localStorage.setItem(STORAGE_KEY, response.access_token);
            resolve(true);
          } else {
            resolve(false);
          }
        },
      });

      this.tokenClient.requestAccessToken();
    });
  }

  /**
   * Check if currently connected to Google Drive
   */
  isConnected(): boolean {
    return Boolean(this.accessToken);
  }

  /**
   * Disconnect from Google Drive and clear tokens
   */
  disconnect(): void {
    if (this.accessToken && window.google?.accounts?.oauth2) {
      window.google.accounts.oauth2.revoke(this.accessToken, () => {
        console.log('Google Drive token revoked');
      });
    }

    this.accessToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  /**
   * Open Google Drive file picker
   * Returns selected file info or null if cancelled
   */
  async openPicker(): Promise<GoogleDriveFile | null> {
    if (!this.accessToken) {
      throw new Error('Not connected to Google Drive');
    }

    await this.init();

    return new Promise((resolve) => {
      const view = new window.google!.picker.DocsView();
      view.setMimeTypes(`${MIME_TYPES.CSV},${MIME_TYPES.GOOGLE_SHEETS}`);

      const picker = new window.google!.picker.PickerBuilder()
        .setOAuthToken(this.accessToken!)
        .setDeveloperKey(GOOGLE_API_KEY!)
        .addView(view)
        .setCallback((data: GooglePickerResponse) => {
          if (data.action === window.google!.picker.Action.PICKED && data.docs?.[0]) {
            const doc = data.docs[0];
            resolve({
              id: doc.id,
              name: doc.name,
              mimeType: doc.mimeType,
            });
          } else if (data.action === window.google!.picker.Action.CANCEL) {
            resolve(null);
          }
        })
        .build();

      picker.setVisible(true);
    });
  }

  /**
   * Read a CSV file from Google Drive
   */
  async readCsvFile(fileId: string): Promise<string> {
    if (!this.accessToken) {
      throw new Error('Not connected to Google Drive');
    }

    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
      {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to read file: ${response.statusText}`);
    }

    return response.text();
  }

  /**
   * Read a Google Sheet as CSV
   */
  async readGoogleSheet(fileId: string, sheetId?: string): Promise<string> {
    if (!this.accessToken) {
      throw new Error('Not connected to Google Drive');
    }

    const url = sheetId
      ? `https://docs.google.com/spreadsheets/d/${fileId}/export?format=csv&gid=${sheetId}`
      : `https://docs.google.com/spreadsheets/d/${fileId}/export?format=csv`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to export sheet: ${response.statusText}`);
    }

    return response.text();
  }

  /**
   * Read file content - handles both CSV files and Google Sheets
   */
  async readFile(file: GoogleDriveFile): Promise<string> {
    if (file.mimeType === MIME_TYPES.GOOGLE_SHEETS) {
      return this.readGoogleSheet(file.id);
    } else {
      return this.readCsvFile(file.id);
    }
  }
}

// Singleton instance
let serviceInstance: GoogleDriveService | null = null;

export function getGoogleDriveService(): GoogleDriveService {
  if (!serviceInstance) {
    serviceInstance = new GoogleDriveService();
  }
  return serviceInstance;
}

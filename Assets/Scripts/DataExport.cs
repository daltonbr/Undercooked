using System.IO;
using System.Runtime.InteropServices;
using UnityEngine;

namespace Undercooked
{
    // Where the session files are written, and how they reach the researcher.
    // Editor: files stay in Assets/results, as before.
    // WebGL: files go to persistentDataPath (kept in the browser's IndexedDB) and
    // are offered for download at the end of the session.
    public static class DataExport
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")]
        private static extern void DownloadTextFile(string fileName, string content);
#endif

        public static string ResultsFolder()
        {
#if UNITY_EDITOR
            string folder = Application.dataPath + "/results/";
#else
            string folder = Application.persistentDataPath + "/results/";
#endif
            Directory.CreateDirectory(folder);
            return folder;
        }

        public static void DownloadFile(string path)
        {
            if (!File.Exists(path))
            {
                Debug.LogWarning("[DataExport] File not found: " + path);
                return;
            }
#if UNITY_WEBGL && !UNITY_EDITOR
            DownloadTextFile(Path.GetFileName(path), File.ReadAllText(path));
#else
            Debug.Log("[DataExport] Download skipped outside WebGL: " + path);
#endif
        }
    }
}

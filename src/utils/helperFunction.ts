import axios from "axios";
import toast from "react-hot-toast";

//function to export excel data
export const exportData = async (route: string, file_name: string) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_PUBLIC_SERVER_URI}${route}`,
      {
        withCredentials: true,
        responseType: "blob",
      }
    );

    const blob = new Blob([response.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    // Create a download link
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.download = `${file_name}.xlsx`;
    link.click();
  } catch (error) {
    console.error("Error during export:", error);
    toast.error("Error during export");
  }
};

//function to export zip data
export const exportZipData = async (route: string, file_name: string) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_PUBLIC_SERVER_URI}${route}`,
      {
        withCredentials: true,
        responseType: "blob",
      }
    );

    const blob = new Blob([response.data], { type: "application/zip" });
    console.log("Blob size:", blob.size); // Check size of blob

    // Create a download link
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.download = `${file_name}.zip`;
    link.click();
  } catch (error) {
    console.error("Error during export:", error);
    toast.error("Error during export");
  }
};

export const exportGzData = async (route: string, file_name: string) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_PUBLIC_SERVER_URI}${route}`,
      {
        withCredentials: true,
        responseType: "blob", // We expect a blob as the response
      }
    );

    // Create a new Blob with the correct MIME type for .gz files
    const blob = new Blob([response.data], { type: "application/gzip" });
    console.log("Blob size:", blob.size); // Check size of blob

    // Create a download link
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.download = `${file_name}.gz`; // Change extension to .gz
    link.click();

    // Clean up by revoking the object URL
    window.URL.revokeObjectURL(link.href);
  } catch (error) {
    console.error("Error during export:", error);
    toast.error("Error during export");
  }
};

export function formatDate(dateString: any) {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatDate2(dateString: string): string {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
  };
  return date.toLocaleDateString("en-US", options);
}

export function formatDate3(dateString: string): string {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
  };
  return date.toLocaleDateString("en-US", options);
}

export function formatDateMonthYear(dateString: string): string {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = {
    month: "short",
    year: "numeric",
  };
  return date.toLocaleDateString("en-US", options);
}

export function capitalizeFirstLetter(word: string): string {
  if (!word) return "";
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export const formatNumber = (numberString: any): string | undefined => {
  if (numberString) {
    // Convert the input to a number and fix to two decimal places
    const num = parseFloat(numberString).toFixed(2);

    // Split the number into integer and fractional parts
    const parts = num.split(".");

    // Add commas to the integer part
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    // Join and return the formatted string
    return parts.join(".");
  }
  return undefined; // Return undefined if the input is falsy
};

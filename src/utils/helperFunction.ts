import axios from "axios";
import toast from "react-hot-toast";
import Swal from "sweetalert2";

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
        responseType: "blob",
      }
    );

    // Check if the response is JSON (e.g., indicating a message instead of a file)
    const contentType = response.headers["content-type"];

    // If response is JSON, don't attempt download, show message instead
    if (contentType.includes("application/json")) {
      const reader = new FileReader();
      reader.onload = function () {
        const jsonResponse = JSON.parse(reader.result as string);
        Swal.fire({
          title: jsonResponse.message,
          icon: "success",
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      };
      reader.readAsText(response.data);
    } else if (contentType === "application/gzip") {
      // Otherwise, handle the download of the .gz file
      const blob = new Blob([response.data], { type: "application/gzip" });
      console.log("Blob size:", blob.size); // Log size of blob

      // Create a download link
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = `${file_name}.gz`; // Use .gz extension
      link.click();

      // Clean up by revoking the object URL
      window.URL.revokeObjectURL(link.href);
    }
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

export const monthMap = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

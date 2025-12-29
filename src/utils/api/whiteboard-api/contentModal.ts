// gradesService.js
import axiosInstance2 from "../axiosInstance2";

export const getAllGrades = async () => {
    const payload = {
        search: "",
        start: "0",
        limit: "10",
    };

    try {
        const response = await axiosInstance2.post("/grades/getAllGrades", payload);
        return response.data;
    } catch (error) {
        console.error("Failed to load Grades:", error);
        throw error;
    }
};

export const getClassByGrade = async (GradeId: any) => {

    const payload = {
        gradeId: GradeId
    }

    try {
        const response = await axiosInstance2.post("/classes/getClassByGrade", payload);
        return response.data;
    } catch (error) {
        console.error("Failed to load Grades:", error);
        throw error;
    }
};

export const getMediumsByClassId = async (classId: any) => {

    const payload = {
        classId: classId
    }

    try {
        const response = await axiosInstance2.post("/medium/getMediumsByClassId", payload);
        return response.data;
    } catch (error) {
        console.error("Failed to load Grades:", error);
        throw error;
    }
};


export const getSubjectByMedium = async (mediumId: any) => {

    const payload = {
        mediumId: mediumId
    }

    try {
        const response = await axiosInstance2.post("/subject/getSubjectByMedium", payload);
        return response.data;
    } catch (error) {
        console.error("Failed to load Grades:", error);
        throw error;
    }
};

export const getBooksBySubjectId = async (subjectId: any) => {

    const payload = {
        subjectId: subjectId
    }

    try {
        const response = await axiosInstance2.post("/books/getBooksBySubjectId", payload);
        return response.data;
    } catch (error) {
        console.error("Failed to load Grades:", error);
        throw error;
    }
};

export const getChapterByBooksId = async (bookId: any) => {

    const payload = {
        booksId: bookId
    }

    try {
        const response = await axiosInstance2.post("/chapter/getChapterByBooksId", payload);
        return response.data;
    } catch (error) {
        console.error("Failed to load Grades:", error);
        throw error;
    }
};







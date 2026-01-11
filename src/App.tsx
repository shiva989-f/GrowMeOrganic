import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { OverlayPanel } from "primereact/overlaypanel";
import { Button } from "primereact/button";
import { InputNumber } from "primereact/inputnumber";

const App = () => {
  const [data, setData] = useState<any[]>([]);
  const [selectedData, setSelectedData] = useState<any[]>([]);
  const [selectedCount, setSelectedCount] = useState<number>(0);
  const [totalRecords, setTotalRecords] = useState(10836);
  const [first, setFirst] = useState(0);
  const overlayRef = useRef<OverlayPanel | null>(null);

  // Function to fetch data from api
  const fetchAPIData = async (pageNo: number = 1) => {
    try {
      const response = await axios.get(
        `https://api.artic.edu/api/v1/artworks?page=${pageNo}`
      );
      const resData = response.data;
      setData(resData.data);
      setTotalRecords(resData.pagination.total);
      return resData.data;
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  // Fetch API data once on mount
  useEffect(() => {
    fetchAPIData();
  }, []);

  // Handle Page Change
  const onPageChange = (event: any) => {
    const pageNo = event.page + 1;
    setFirst(event.first);
    fetchAPIData(pageNo);
  };

  const titleHeader = () => {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: ".4rem",
          cursor: "pointer",
          color: "inherit",
        }}
        onClick={(e) => overlayRef.current?.toggle(e)}
      >
        <i className="pi pi-angle-down" style={{ fontSize: "0.9rem" }}></i>
        <span style={{ marginRight: "0.25rem" }}>Title</span>
      </div>
    );
  };

  // Handle User Input to select rows
  const handleSelectRows = async () => {
    let totalToSelect = selectedCount;
    let selected: any[] = [];
    let currentPage = 1;

    while (totalToSelect > 0) {
      const response = await axios.get(
        `https://api.artic.edu/api/v1/artworks?page=${currentPage}`
      );
      const pageData = response.data.data;

      if (!pageData.length) break;

      if (totalToSelect <= pageData.length) {
        selected = [...selected, ...pageData.slice(0, totalToSelect)];
        totalToSelect = 0;
      } else {
        selected = [...selected, ...pageData];
        totalToSelect -= pageData.length;
        currentPage++;
      }
    }
    setSelectedData(selected);
    overlayRef.current?.hide();
  };

  return (
    <div className="p-4">
      <DataTable
        value={data}
        selectionMode={"checkbox"}
        selection={selectedData}
        onSelectionChange={(e: any) => setSelectedData(e.value)}
        dataKey="id"
        tableStyle={{ minWidth: "70rem" }}
        totalRecords={totalRecords}
        lazy
        first={first} // Highlight the paginator number with current page fetched
        onPage={onPageChange}
        paginator
        rows={12}
      >
        <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
        <Column field="title" header={titleHeader} />
        <Column field="place_of_origin" header="Place Of Origin" />
        <Column field="artist_display" header="Artist Display" />
        <Column field="inscriptions" header="Inscriptions" />
        <Column field="date_start" header="Date Start" />
        <Column field="date_end" header="Date End" />
      </DataTable>

      <OverlayPanel ref={overlayRef} showCloseIcon>
        <div style={{ display: "flex", flexDirection: "column", gap: ".5rem" }}>
          <InputNumber
            value={selectedCount}
            placeholder="Enter value"
            onValueChange={(e) => setSelectedCount(Number(e.target.value))}
          />
          <Button label="Submit" onClick={handleSelectRows} />
        </div>
      </OverlayPanel>
    </div>
  );
};

export default App;

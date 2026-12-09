
import React from 'react';
import { Button, ButtonGroup } from 'react-bootstrap';

const Pagination = ({ meta, onPageChange, showingCount }) => {
  if (!meta) return null;

  const currentPage = Number(meta.current_page) || 1;
  const lastPage = Number(meta.last_page) || 1;
  const total = Number(meta.total) || 0;

  const showing = showingCount ?? (
    total > 0
      ? Number(meta.to) - Number(meta.from) + 1
      : 0
  );

  if (lastPage <= 1) return null;

  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 my-3">
      <span className="text-muted small">
        Showing <strong>{showing}</strong> of{' '}
        <strong>{total}</strong> products
      </span>

      <ButtonGroup>
        <Button
          variant="outline-white"
          className="pink-outline bg-white p-3"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          &laquo;
        </Button>

        <Button
          variant="white"
          className="border bg-white p-3"
          disabled
        >
          {currentPage} / {lastPage}
        </Button>

        <Button
          variant="outline-white"
          className="pink-outline bg-white p-3"
          disabled={currentPage === lastPage}
          onClick={() => onPageChange(currentPage + 1)}
        >
          &raquo;
        </Button>
      </ButtonGroup>
    </div>
  );
};

export default Pagination;
package dev.capitolguide.congress.dto;

public class PaginationDto
{
    private Integer count;
    private String next;

    public Integer getCount()
    {
        return count;
    }

    public void setCount(Integer count)
    {
        this.count = count;
    }

    public String getNext()
    {
        return next;
    }

    public void setNext(String next)
    {
        this.next = next;
    }
}

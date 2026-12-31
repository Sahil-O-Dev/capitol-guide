package dev.capitolguide.member.dto;

public class PartyHistoryResponseDto
{
    private String partyAbbreviation;
    private String partyName;
    private Integer startYear;
    private Integer endYear;

    public String getPartyAbbreviation()
    {
        return partyAbbreviation;
    }

    public void setPartyAbbreviation(String partyAbbreviation)
    {
        this.partyAbbreviation = partyAbbreviation;
    }

    public String getPartyName()
    {
        return partyName;
    }

    public void setPartyName(String partyName)
    {
        this.partyName = partyName;
    }

    public Integer getStartYear()
    {
        return startYear;
    }

    public void setStartYear(Integer startYear)
    {
        this.startYear = startYear;
    }

    public Integer getEndYear()
    {
        return endYear;
    }

    public void setEndYear(Integer endYear)
    {
        this.endYear = endYear;
    }
}
